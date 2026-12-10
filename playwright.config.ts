import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:3100' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: { command: 'NEXT_PUBLIC_WEB3FORMS_KEY=e2e-test-key npm run build && npx serve out -l 3100', url: 'http://localhost:3100', reuseExistingServer: !process.env.CI, timeout: 180_000 },
});
