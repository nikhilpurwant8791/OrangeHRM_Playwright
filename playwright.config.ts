import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { getBaseURL, getEnvironment, isPublicDemo } from './config/environment';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const baseURL = getBaseURL();
const environment = getEnvironment();
const authFile = path.resolve(process.cwd(), '.auth', 'admin.json');
const hasAdminCredentials = Boolean(
  process.env.ORANGEHRM_ADMIN_USERNAME && process.env.ORANGEHRM_ADMIN_PASSWORD,
);
const hasAdminAuth = hasAdminCredentials || existsSync(authFile);
const browserProjects = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: process.env.CI || isPublicDemo(baseURL) ? 1 : undefined,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  failOnFlakyTests: !!process.env.CI,
  metadata: { environment, baseURL },
  reporter: process.env.CI
    ? 'blob'
    : [
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/run/junit.xml' }],
      ],
  outputDir: 'test-results/run',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    storageState: hasAdminAuth ? authFile : undefined,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
  },
  projects: [
    ...(hasAdminAuth
      ? [
          {
            name: 'setup',
            testMatch: '**/auth.setup.ts',
            use: { ...devices['Desktop Chrome'] },
          },
        ]
      : []),
    ...browserProjects.map((project) => ({
      ...project,
      dependencies: hasAdminAuth ? ['setup'] : undefined,
      testIgnore: '**/auth.setup.ts',
      use: {
        ...project.use,
      },
    })),
  ],
});
