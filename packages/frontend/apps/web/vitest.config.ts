import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const serverOnlyMarkerPath: string = fileURLToPath(
  new URL('empty.js', import.meta.resolve('server-only')),
);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'server-only': serverOnlyMarkerPath,
    },
  },
  test: {
    clearMocks: false,
    coverage: {
      exclude: ['src/**/*Fixtures.ts'],
    },
    environment: 'jsdom',
    passWithNoTests: true,
    projects: [
      {
        extends: true,
        test: {
          exclude: ['src/**/*.int.spec.{ts,tsx}'],
          include: ['src/**/*.spec.{ts,tsx}'],
          name: 'Unit',
        },
      },
      {
        extends: true,
        test: {
          include: ['src/**/*.int.spec.{ts,tsx}'],
          name: 'Integration',
        },
      },
    ],
    sequence: {
      hooks: 'parallel',
    },
  },
});
