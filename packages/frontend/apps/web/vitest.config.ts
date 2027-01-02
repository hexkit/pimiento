import { fileURLToPath } from 'node:url';

import { config } from '@dotenvx/dotenvx';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const serverOnlyMarkerPath: string = fileURLToPath(
  new URL('empty.js', import.meta.resolve('server-only')),
);

config({ ignore: ['MISSING_ENV_FILE'], quiet: true });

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
          environment: 'node',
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
