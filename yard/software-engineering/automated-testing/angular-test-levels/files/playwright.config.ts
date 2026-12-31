import { defineConfig, devices } from '@playwright/test';

const MAVEN = process.platform === 'win32' ? 'mvnw.cmd' : './mvnw';
const IS_CI = Boolean(process.env['CI']);
const START_TIMEOUT_MILLISECONDS = 180_000;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: IS_CI,
  retries: 0,
  reporter: IS_CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4200', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: [
    {
      // TestApplication starts the backend with a throwaway database in Docker.
      command: `${MAVEN} --batch-mode --quiet spring-boot:test-run`,
      cwd: '../backend',
      url: 'http://localhost:8080/api/products',
      timeout: START_TIMEOUT_MILLISECONDS,
      reuseExistingServer: !IS_CI,
    },
    {
      command: 'npm start',
      url: 'http://localhost:4200',
      timeout: START_TIMEOUT_MILLISECONDS,
      reuseExistingServer: !IS_CI,
    },
  ],
});
