import { test, expect } from '@playwright/test';
import { controlContrast } from '../helpers/contrast';

async function expectControlsReadable(page, scope = page) {
  const controls = scope.locator('button:visible, a:visible, input:visible, select:visible, textarea:visible, summary:visible');
  const samples = await controlContrast(controls);
  expect(samples.filter(sample => sample.ratio < 4.5), JSON.stringify(samples.filter(sample => sample.ratio < 4.5))).toEqual([]);
}

test('theme follows the device, persists user choice, and preserves login controls', async ({ page }, testInfo) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/login');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expectControlsReadable(page);
  const password = page.getByLabel('Password', { exact: true });
  await password.fill('Theme-preview-only');
  await page.getByRole('button', { name: 'Show password', exact: true }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Hide password', exact: true }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await page.screenshot({ path: testInfo.outputPath('login-dark.png'), fullPage: true });
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expectControlsReadable(page);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Forgot Password?' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expectControlsReadable(page);
  await page.getByRole('button', { name: 'Switch to dark mode' }).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expectControlsReadable(page);
  await page.evaluate(() => { localStorage.setItem('workside-signals-theme', 'light'); window.dispatchEvent(new StorageEvent('storage', { key: 'workside-signals-theme', newValue: 'light' })); });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

for (const theme of ['light', 'dark']) {
  test(`${theme} public and admin controls remain readable and usable`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.route('**/api/public/content', route => route.fulfill({ json: { faqs: [{ id: 'one', question: 'How do I sign in?', answer: 'Use your authorized account.', category: 'Access', order: 1 }], testimonials: [] } }));
    await page.goto('/'); await expect(page.locator('.site-hero')).toBeVisible();
    await expectControlsReadable(page);
    const menu = page.getByRole('button', { name: 'Toggle navigation' });
    if (await menu.isVisible()) { await menu.click(); await expectControlsReadable(page.locator('header')); }
    await page.getByRole('link', { name: 'FAQs', exact: true }).click();
    await page.locator('summary').first().click(); await expect(page.locator('details[open]')).toHaveCount(1);
    await expectControlsReadable(page);
    for (const path of ['/terms', '/privacy', '/admin']) {
      await page.goto(path); await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expectControlsReadable(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
    await page.route('**/api/portal/**', route => {
      const path = new URL(route.request().url()).pathname;
      let json;
      if (path.endsWith('/session')) json = { admin: { uid: 'owner', email: 'owner@example.com', isOwner: true, role: 'owner', csrf: 'fixture' } };
      else if (path.endsWith('/content')) json = { faqs: [], testimonials: [] };
      else if (path.endsWith('/users')) json = { users: [{ uid: 'user', email: 'user@example.com', displayName: 'Test User', role: 'tenant-user', tenantId: 'tenant', disabled: false, portalRole: '' }] };
      else if (path.endsWith('/tenants')) json = { tenants: [{ id: 'tenant', name: 'Test organization' }] };
      else json = { admins: [] };
      return route.fulfill({ json });
    });
    await page.reload(); await page.getByLabel('Question', { exact: true }).waitFor();
    await expectControlsReadable(page);
    await page.getByRole('tab', { name: 'Testimonials', exact: true }).click();
    await page.getByLabel('Visibility').selectOption('published');
    await expect(page.getByRole('checkbox')).toBeVisible(); await expectControlsReadable(page);
    await page.getByRole('tab', { name: 'Users', exact: true }).click();
    await page.getByRole('button', { name: 'View / edit' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectControlsReadable(page, page.getByRole('dialog'));
    await page.screenshot({ path: testInfo.outputPath(`admin-dialog-${theme}.png`), fullPage: true });
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
}

test('theme toggle still works when browser storage is unavailable', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => { Storage.prototype.getItem = () => { throw new DOMException('Blocked', 'SecurityError'); }; Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError'); }; });
  await page.goto('/login');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
