// Test runner config: `npm test` (see docs/testing.md). Tests never reach
// AWS or Neon; tests/setup.mjs swaps those for fakes.

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.mjs'],
    setupFiles: ['tests/setup.mjs'],
    // Starting PGlite (in-memory Postgres) takes a second or two per file.
    hookTimeout: 30_000,
    testTimeout: 15_000,
  },
})
