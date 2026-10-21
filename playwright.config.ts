import { defineConfig, devices } from '@playwright/test';

/**
 * Browser acceptance of complete journeys against running applications:
 *
 *   Laravel (APP_ENV=testing, database foreverlife_mobile_test, seeded with
 *   `php artisan db:seed --class=BrowserAcceptanceSeeder`) and this website
 *   (`npm run build && npm start`) pointed at it.
 *
 * Journeys change data (orders, balances, passwords): reseed before a rerun.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    locale: 'ru-RU',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
});
