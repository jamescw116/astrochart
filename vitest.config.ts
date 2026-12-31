import { defineConfig } from "vitest/config";

// Of its own, because vite.config.ts is only about the page
export default defineConfig({ test: { include: ["tests/**/*.test.ts"] } });
