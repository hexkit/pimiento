import baseConfig from '@inversifyjs/foundation-oxfmt-config';
import { defineConfig } from 'oxfmt';

export default defineConfig({
  ...baseConfig,
  sortTailwindcss: {
    stylesheet: './src/app/globals.css',
  },
});
