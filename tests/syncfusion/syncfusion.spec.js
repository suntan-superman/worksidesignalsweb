import { test, expect } from '@playwright/test';
import { controlContrast } from '../helpers/contrast';
test('Sensors DataGrid renders records and supports sorting, paging and search', async ({ page }) => {
  await page.goto('/tests/syncfusion/fixture.html');
  const grid = page.locator('.e-grid');
  await expect(grid.locator('.e-row')).toHaveCount(25);
  await expect(grid.getByText('Fixture Sensor 01')).toBeVisible();
  const header = grid.getByRole('columnheader', { name: 'Sensor Name' });
  await header.click(); await header.click();
  await expect(grid.locator('.e-row').first()).toContainText('Fixture Sensor 30');
  await expect(grid.locator('.e-pager')).toContainText('2');
  await grid.locator('.e-nextpage:visible').click(); await expect(grid.locator('.e-row')).toHaveCount(5);
  await grid.locator('.e-prevpage:visible').click();
  await expect(grid.locator('.e-row')).toHaveCount(25);
  await grid.getByRole('searchbox', { name: 'Search' }).fill('Fixture Sensor 12');
  await grid.getByRole('searchbox', { name: 'Search' }).press('Enter');
  await expect(grid.locator('.e-row')).toHaveCount(1);
  await grid.locator('.e-row').first().click();
  await expect.poll(() => page.evaluate(() => window.selectedSensorId)).toBe('fixture-sensor-12');
  await grid.getByRole('searchbox', { name: 'Search' }).fill('');
  await grid.getByRole('searchbox', { name: 'Search' }).press('Enter');
  await expect(grid.locator('.e-row')).toHaveCount(25);
  await header.locator('.e-filtermenudiv').click();
  const filter = page.locator('.e-excelfilter');
  await expect(filter).toBeVisible();
  await filter.getByRole('checkbox', { name: 'Select All' }).click();
  await filter.getByText('Fixture Sensor 12', { exact: true }).click();
  await expect(filter.getByRole('button', { name: 'OK', exact: true })).toBeEnabled();
  await filter.getByRole('button', { name: 'OK', exact: true }).click();
  await expect(grid.locator('.e-row')).toHaveCount(1);
  await expect(grid.getByText('Fixture Sensor 12')).toBeVisible();
  const resizeHeader = grid.getByRole('columnheader', { name: 'Sensor Name' });
  const initialWidth = await resizeHeader.evaluate(element => element.getBoundingClientRect().width);
  await resizeHeader.hover();
  const resizeHandle = resizeHeader.locator('.e-rhandler');
  const resizeBox = await resizeHandle.boundingBox();
  expect(resizeBox).not.toBeNull();
  await page.mouse.move(resizeBox.x + resizeBox.width / 2, resizeBox.y + resizeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(resizeBox.x + resizeBox.width / 2 + 40, resizeBox.y + resizeBox.height / 2);
  await page.mouse.up();
  const savedWidth = await page.evaluate(() => Number.parseFloat(JSON.parse(localStorage.getItem('workside_sensors_grid_columns') || '{}').name));
  expect(savedWidth).toBeGreaterThan(0);
  expect(savedWidth).not.toBe(initialWidth);
  await page.reload();
  await expect(page.locator('.e-grid .e-row')).toHaveCount(25);
  const restoredWidth = await page.locator('.e-grid').evaluate(element => Number.parseFloat(String(element.ej2_instances[0].getColumnByField('name').width)));
  expect(restoredWidth).toBe(savedWidth);
});
test('Alerts DataGrid exposes the acknowledge workflow and exports actual records', async ({ page }) => {
  await page.goto('/tests/syncfusion/fixture.html?surface=alerts');
  const grid = page.locator('.e-grid'); await expect(grid.locator('.e-row')).toHaveCount(25);
  await expect(grid.getByText('Fixture Sensor 01')).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent('download'), grid.getByRole('button', { name: 'Excel Export' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^alerts-.*\.xlsx$/);
  await grid.locator('.e-row').first().getByRole('button', { name: 'Acknowledge' }).click();
  await expect.poll(() => page.evaluate(() => window.acknowledgedAlertId)).toBe('fixture-alert-01');
});
test('TimeSeriesChart renders a populated Syncfusion SVG chart', async ({ page }) => {
  await page.goto('/tests/syncfusion/fixture.html?surface=chart');
  await expect(page.locator('#timeseries-chart svg')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#timeseries-chart svg [id*="Series_0"]')).toHaveCount(1);
  await expect(page.getByText('Fixture Sensor - Last 24 Hours')).toBeVisible();
});

for (const theme of ['light', 'dark']) {
  test(`${theme} grids retain readable search, actions and pagination`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/tests/syncfusion/fixture.html?surface=alerts');
    const grid = page.locator('.e-grid'); await expect(grid.locator('.e-row')).toHaveCount(25);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const samples = await controlContrast(grid.locator('button:visible, a:visible, input:visible, .e-input-group-icon:visible, .e-headertext:visible'));
    expect(samples.filter(sample => sample.ratio < 4.5)).toEqual([]);
    const search = grid.locator('.e-search input');
    await search.fill('Fixture Sensor 01'); await search.press('Enter');
    await expect(grid.locator('.e-row')).toHaveCount(1);
    await grid.getByRole('button', { name: 'Acknowledge', exact: true }).click();
    await expect.poll(() => page.evaluate(() => window.acknowledgedAlertId)).toBe('fixture-alert-01');
    await page.screenshot({ path: testInfo.outputPath(`grid-${theme}.png`), fullPage: true });
  });

  test(`${theme} filter popup controls remain readable`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/tests/syncfusion/fixture.html');
    const grid = page.locator('.e-grid'); await expect(grid.locator('.e-row')).toHaveCount(25);
    await grid.getByRole('columnheader', { name: 'Sensor Name' }).locator('.e-filtermenudiv').click();
    const filter = page.locator('.e-excelfilter'); await expect(filter).toBeVisible();
    const samples = await controlContrast(filter.locator('button:visible, input:visible, .e-label:visible, .e-menu-item:visible'));
    expect(samples.filter(sample => sample.ratio < 4.5)).toEqual([]);
    await filter.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(filter).toBeHidden();
  });
}

test('chart background and labels update when the theme changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/tests/syncfusion/fixture.html?surface=chart');
  await expect(page.locator('#timeseries-chart svg')).toBeVisible();
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.locator('#timeseries-chart').evaluate(element => element.ej2_instances?.[0]?.theme)).toBe('MaterialDark');
  await expect(page.locator('#timeseries-chart svg')).toBeVisible();
  await expect.poll(() => page.locator('#timeseries-chart').evaluate(element => element.ej2_instances[0].primaryXAxis.labelStyle.color)).toBe('#e6f0f4');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect.poll(() => page.locator('#timeseries-chart').evaluate(element => element.ej2_instances?.[0]?.theme)).toBe('Material');
});
