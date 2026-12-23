import { defineConfig } from "vitest/config";

// Unit tests for app logic: no database, network or secrets needed, so they run in CI.
export default defineConfig({
  resolve: { tsconfigPaths: true }, // "@/…" imports, as in tsconfig.json
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    restoreMocks: true,
  },
});
