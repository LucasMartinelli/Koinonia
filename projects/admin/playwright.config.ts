import { defineConfig } from '@playwright/test';

const e2ePort = process.env['ADMIN_E2E_PORT'] ?? '4200';
const e2eBaseURL = `http://127.0.0.1:${e2ePort}`;

export default defineConfig({
  testDir: './e2e',
  outputDir: process.env['ADMIN_E2E_OUTPUT'] ?? 'test-results',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: e2eBaseURL,
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: `npm start -- --host 127.0.0.1 --port ${e2ePort}`,
    url: `${e2eBaseURL}/gestao/inicio`,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000
  }
});
