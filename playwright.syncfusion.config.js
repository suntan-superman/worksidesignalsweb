import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/syncfusion', testMatch: '**/*.spec.js', fullyParallel: false,
  retries: 0, workers: 1, timeout: 30_000, expect: { timeout: 8_000 },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/syncfusion', open: 'never' }], ['junit', { outputFile: 'test-results/syncfusion-junit.xml' }]],
  outputDir: 'test-results/syncfusion', use: { baseURL: 'http://127.0.0.1:4180', ...devices['Desktop Chrome'], channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: { command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 4180 --strictPort', url: 'http://127.0.0.1:4180/tests/syncfusion/fixture.html', reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
