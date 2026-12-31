// apps/api/vitest.config.ts - Vitest settings for the API tests.


import { defineConfig } from "vitest/config";

// Whole-router tests run hundreds of requests; under a loaded machine or CI runner the 5 s default is too tight
export default defineConfig({ test: { setupFiles: ["./src/test/one-machine.ts"], testTimeout: 30_000, hookTimeout: 30_000 } });
