import { test, expect } from '@playwright/test';

async function expectStyledForm(page, heading) {
  await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  const metrics = await page.evaluate(() => {
    const shell = document.querySelector('#root > div');
    const title = document.querySelector('h1');
    const button = document.querySelector('button[type="submit"]');
    const card = title.closest('.auth-card');
    const bounds = card.getBoundingClientRect();
    const buttonStyle = getComputedStyle(button);
    return {
      display: getComputedStyle(shell).display,
      headingSize: parseFloat(getComputedStyle(title).fontSize),
      cardWidth: bounds.width,
      cardHeight: bounds.height,
      centerOffset: Math.abs(bounds.x + bounds.width / 2 - innerWidth / 2),
      borderRadius: parseFloat(getComputedStyle(card).borderRadius),
      buttonHeight: button.getBoundingClientRect().height,
      buttonBackground: buttonStyle.backgroundColor,
      inputHeight: document.querySelector('input').getBoundingClientRect().height,
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  expect(metrics.display).toBe('flex');
  expect(metrics.headingSize).toBeGreaterThanOrEqual(24);
  expect(metrics.cardWidth).toBeGreaterThan(280);
  expect(metrics.cardWidth).toBeLessThanOrEqual(449);
  expect(metrics.centerOffset).toBeLessThan(2);
  expect(metrics.borderRadius).toBeGreaterThanOrEqual(16);
  expect(metrics.buttonHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.cardHeight).toBeLessThanOrEqual(520);
  expect(metrics.buttonBackground).not.toBe('rgba(0, 0, 0, 0)');
  expect(metrics.inputHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.horizontalOverflow).toBeLessThanOrEqual(1);
}

test('built login is styled on direct and protected routes', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const route of ['/login', '/dashboard']) {
    const response = await page.goto(route);
    expect(response.status()).toBe(200);
    await expect(page).toHaveURL(/\/login$/);
    await expectStyledForm(page, 'Workside Signals');
  }
  await page.screenshot({ path: testInfo.outputPath('login.png'), fullPage: true });
  expect(errors).toEqual([]);
});

test('password reset renders correctly and links back to login', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto('/forgot-password');
  expect(response.status()).toBe(200);
  await expectStyledForm(page, 'Reset Password');
  await page.screenshot({ path: testInfo.outputPath('reset.png'), fullPage: true });
  await page.getByRole('link', { name: /back to (sign in|login)/i }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expectStyledForm(page, 'Workside Signals');
  expect(errors).toEqual([]);
});
