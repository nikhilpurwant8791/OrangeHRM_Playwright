import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'node:path';
import { getBaseURL, getEnvironment, isPublicDemo } from './config/environment';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const baseURL = getBaseURL();
const environment = getEnvironment();

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: process.env.CI || isPublicDemo(baseURL) ? 1 : undefined,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  failOnFlakyTests: !!process.env.CI,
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
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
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
