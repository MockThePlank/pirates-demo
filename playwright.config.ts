import { defineConfig, devices } from '@playwright/test';

/**
 * Wogegen getestet wird:
 * - ohne Angabe: die echte Pirate App im Internet (https://app.urbanpirate.de)
 * - OFFLINE=1: eine lokale Kopie in `app/` (vorher `npm run offline:prepare`)
 * - BASE_URL=...: jede andere Adresse, z. B. ein lokaler Dev-Server
 */
const LIVE_URL = 'https://app.urbanpirate.de';
export const OFFLINE_URL = 'http://127.0.0.1:4173';

const baseURL = process.env.BASE_URL ?? (process.env.OFFLINE === '1' ? OFFLINE_URL : LIVE_URL);

export default defineConfig({
  testDir: './tests',
  globalSetup: './support/global-setup.ts',
  /* Vor Publikum: Tests nacheinander, damit man jedem Schritt folgen kann. */
  fullyParallel: false,
  workers: process.env.CI ? 2 : 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    /* SLOW=1 bremst jede Aktion, damit das Publikum mitkommt (am besten mit --headed). */
    launchOptions: { slowMo: process.env.SLOW === '1' ? 600 : 0 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
