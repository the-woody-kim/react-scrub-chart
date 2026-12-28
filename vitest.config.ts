import { defineConfig } from "vitest/config";

// css: true, because Vitest otherwise hands theme.test.ts an empty stylesheet.
export default defineConfig({ test: { include: ["src/**/*.test.{ts,tsx}"], css: true } });
