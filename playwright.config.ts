import { defineConfig } from '@playwright/test';

const baseURL = new URL(process.env.LIBRARY_BASE_URL ?? 'https://rahulshettyacademy.com/Library/');
if (!baseURL.pathname.endsWith('/')) {
  baseURL.pathname += '/';
}

if (!process.env.PLAYWRIGHT_LIBRARY_REPORT_DIR) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  process.env.PLAYWRIGHT_LIBRARY_REPORT_DIR = `reports/${timestamp}-${process.pid}`;
  console.log(`Reportes de esta ejecución en ${process.env.PLAYWRIGHT_LIBRARY_REPORT_DIR}`);
}
const reportDir = process.env.PLAYWRIGHT_LIBRARY_REPORT_DIR;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env.CI,
  outputDir: `${reportDir}/results`,
  reporter: [
    ['list'],
    ['html', { outputFolder: `${reportDir}/html`, open: 'never' }],
    ['junit', { outputFile: `${reportDir}/junit.xml` }],
  ],
  use: {
    baseURL: baseURL.href,
    extraHTTPHeaders: { Accept: 'application/json' },
  },
});
