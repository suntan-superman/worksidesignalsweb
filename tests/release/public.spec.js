import { test, expect } from '@playwright/test';

const faqs = [{ id: 'access', question: 'How do I access Workside Signals?', answer: 'Sign in using your authorized organization account.', category: 'Access', order: 1, status: 'published', version: 1 }];
test.beforeEach(async ({ page }) => {
  await page.route('**/api/public/content', route => route.fulfill({ json: { faqs, testimonials: [] } }));
});

test('public homepage, legal pages and FAQ are usable and styled', async ({ page }, testInfo) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('See the signal.');
  await expect(page.getByRole('link', { name: 'Sign in to Workside Signals' })).toHaveAttribute('href', '/login');
  await expect(page.getByText('© 2026 Workside Software. All rights reserved.', { exact: true })).toBeVisible();
  expect(await page.locator('.site-hero').evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: testInfo.outputPath('homepage.png'), fullPage: true });
  await page.getByRole('link', { name: 'Privacy policy', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy');
  await page.getByRole('link', { name: 'Terms of use', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms of use');
  await page.getByRole('link', { name: 'Frequently asked questions', exact: true }).click();
  await page.locator('summary').filter({ hasText: faqs[0].question }).click();
  await expect(page.getByText(faqs[0].answer, { exact: true })).toBeVisible();
  await page.getByRole('searchbox').fill('no matching topic');
  await expect(page.getByText('No questions match your search.', { exact: false })).toBeVisible();
  expect(errors).toEqual([]);
});

test('OTP flow, content editing and ordinary-admin user management', async ({ page }, testInfo) => {
  let loggedIn = false; let savedFaq = null; let savedUser = null;
  await page.route('**/api/portal/**', async route => {
    const request = route.request(); const path = new URL(request.url()).pathname.replace('/api/portal', '');
    const admin = { uid: 'editor', email: 'editor@example.com', role: 'admin', isOwner: false, csrf: 'test-csrf' };
    let json = {};
    if (path === '/session') return route.fulfill({ status: loggedIn ? 200 : 401, json: loggedIn ? { admin } : { error: { message: 'Please sign in' } } });
    if (path === '/auth/request') json = { challengeId: 'test-challenge', message: 'If this email has admin access, a six-digit code has been sent.' };
    else if (path === '/auth/verify') { expect(request.postDataJSON().code).toBe('123456'); loggedIn = true; json = { admin }; }
    else if (path === '/content') json = { faqs: savedFaq ? [savedFaq] : faqs, testimonials: [] };
    else if (path.startsWith('/content/faqs/') && request.method() === 'PUT') { expect(request.headers()['x-portal-csrf']).toBe('test-csrf'); savedFaq = { ...request.postDataJSON(), id: 'saved', version: 1 }; json = savedFaq; }
    else if (path === '/users') json = { users: [{ uid: 'user', email: 'user@example.com', displayName: savedUser?.displayName || 'Test User', disabled: false, role: 'tenant-user', tenantId: 'tenant', tenantName: 'Organization', portalRole: '' }] };
    else if (path === '/tenants') json = { tenants: [{ id: 'tenant', name: 'Organization' }] };
    else if (path === '/users/user') { savedUser = request.postDataJSON(); json = { success: true }; }
    else if (path === '/auth/logout') { loggedIn = false; json = { success: true }; }
    else return route.fulfill({ status: 404, json: { error: { message: 'Unexpected test request' } } });
    return route.fulfill({ json });
  });
  await page.goto('/admin');
  await page.getByLabel('Admin email').fill('editor@example.com');
  await page.getByRole('button', { name: /Email me a sign-in code/ }).click();
  await page.getByLabel('One-time code').fill('123456');
  await page.getByRole('button', { name: 'Verify and sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Website administration' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Administrators', exact: true })).toHaveCount(0);
  await page.getByLabel('Question', { exact: true }).fill('New FAQ question?');
  await page.getByLabel('Answer', { exact: true }).fill('A useful new answer.');
  await page.getByLabel('Visibility').selectOption('published');
  await page.getByRole('button', { name: 'Save FAQ', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'New FAQ question?' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('admin-content.png'), fullPage: true });
  await page.getByRole('tab', { name: 'Users', exact: true }).click();
  await page.getByRole('button', { name: 'View / edit' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('option', { name: 'Platform administrator' })).toHaveCount(0);
  await page.getByLabel('Display name', { exact: true }).fill('Updated User');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Updated User', { exact: true })).toBeVisible();
  expect(savedUser).toEqual({ displayName: 'Updated User' });
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Admin email')).toBeVisible();
});

test('owner can use the administrator management screen', async ({ page }) => {
  const admins = [{ uid: 'owner', email: 'admin@worksidesoftware.com', role: 'owner' }];
  await page.route('**/api/portal/**', async route => {
    const path = new URL(route.request().url()).pathname.replace('/api/portal', ''); let json;
    if (path === '/session') json = { admin: { uid: 'owner', email: admins[0].email, isOwner: true, role: 'owner', csrf: 'test-csrf' } };
    else if (path === '/content') json = { faqs, testimonials: [] };
    else if (path === '/admins' && route.request().method() === 'POST') { admins.push({ uid: 'new', email: route.request().postDataJSON().email, role: 'admin' }); json = admins[1]; }
    else if (path === '/admins') json = { admins };
    else if (path === '/admins/new') { admins.pop(); json = { success: true }; }
    else throw new Error('Unexpected request');
    await route.fulfill({ json });
  });
  await page.goto('/admin');
  await page.getByRole('tab', { name: 'Administrators', exact: true }).click();
  await page.getByLabel('Email', { exact: true }).fill('new@example.com');
  await page.getByRole('button', { name: 'Grant admin access' }).click();
  await expect(page.getByRole('heading', { name: 'new@example.com' })).toBeVisible();
  await page.getByRole('button', { name: 'Remove access', exact: true }).click();
  await page.getByRole('button', { name: 'Remove admin access', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'new@example.com' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'admin@worksidesoftware.com', exact: true })).toBeVisible();
});
