import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: 0,
  use: { baseURL: `http://localhost:${PORT}`, channel: process.env.PW_CHANNEL ?? "chrome" },
  projects: [{ name: "Pixel 7", use: { ...devices["Pixel 7"], channel: process.env.PW_CHANNEL ?? "chrome" } }],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    port: PORT,
    timeout: 300_000,
    reuseExistingServer: false,
    env: { OWOBOOK_MEMORY: "1", OWOBOOK_FAKE_MODEL: "1", DEMO_COOKIE_SECRET: "e2e-secret-not-for-production" },
  },
});
