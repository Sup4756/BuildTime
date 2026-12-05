import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  use: { channel: "chrome", baseURL: "http://localhost:5173" },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { SHOP_DB: "data/e2e.db" },
  },
});
