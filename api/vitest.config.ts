import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: ["./src/test/setup.ts"],
    fileParallelism: false, // API tests share one test database, so run files one after another
    testTimeout: 60000,
    hookTimeout: 60000, // the setup before each test makes many database calls, which is slow over the internet
  },
});
