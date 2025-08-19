import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // Memory-Optimierungen
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: true, // Verhindert Memory-Leaks zwischen Tests
      },
    },
    // Timeout-Einstellungen
    testTimeout: 30000,
    hookTimeout: 30000,
    // Isolierung für bessere Memory-Verwaltung
    isolate: true,
    // Weniger parallele Tests
    maxConcurrency: 3,
    // Cleanup nach jedem Test
    clearMocks: true,
    restoreMocks: true,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  esbuild: {
    jsx: 'automatic',
  },
})