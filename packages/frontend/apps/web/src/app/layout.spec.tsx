import { beforeAll, describe, expect, it } from 'vitest';

import RootLayout from './layout.tsx';

describe(RootLayout, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = RootLayout({ children: 'Page', params: Promise.resolve({}) });
    });

    it('should return an English document with the page', () => {
      expect(result).toStrictEqual(
        <html lang="en">
          <body className="flex min-h-dvh flex-col">Page</body>
        </html>,
      );
    });
  });
});
