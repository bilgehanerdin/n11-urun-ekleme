import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Canlı sitede paralel istekler bot korumasını tetikleyebilir.
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.n11.com',
    locale: 'tr-TR',
    timezoneId: 'Europe/Istanbul',
    viewport: { width: 1440, height: 900 },
    // n11, headless Chromium'u Cloudflare "Attention Required" sayfasıyla engelliyor.
    // Bu nedenle testler görünür (headed) tarayıcıda koşuyor.
    headless: false,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
});
