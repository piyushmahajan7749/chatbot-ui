import { defineConfig } from "@playwright/test"
export default defineConfig({
  testDir: ".",
  testMatch: "welcome-examples.spec.ts",
  use: { browserName: "chromium" },
})
