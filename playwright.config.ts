import { defineConfig } from "@playwright/test";

// A fresh test database per run: no reuse of data, no touching the user DB.
const runId = Date.now();
const dbPath = `data/e2e-${runId}.db`;

export default defineConfig({
  testDir: "e2e",
  use: { channel: "chrome", baseURL: "http://localhost:5173" },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { SHOP_DB: dbPath },
  },
});
