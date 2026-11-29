import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const baseURL = process.env.ORANGEHRM_BASE_URL || 'https://opensource-demo.orangehrmlive.com';
const environment = process.env.ENV ?? process.env.ORANGEHRM_ENV ?? 'demo';

if (!['dev', 'demo', 'prod'].includes(environment)) {
  throw new Error(`Unsupported ENV "${environment}". Use dev, demo, or prod.`);
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: process.env.CI || baseURL === 'https://opensource-demo.orangehrmlive.com' ? 1 : undefined,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  metadata: { environment, baseURL },
  reporter: [['html', { open: 'never' }]],
  outputDir: 'test-results',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
