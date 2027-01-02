import { beforeAll, describe, expect, it } from 'vitest';

import { readReturnPath } from './readReturnPath.ts';

describe(readReturnPath, () => {
  describe.each<
    [string, string | string[] | null | undefined, string | undefined]
  >([
    ['a path', '/cart', '/cart'],
    [
      'a path with a query and a fragment',
      '/search?text=a%20b&page=2#top',
      '/search?text=a%20b&page=2#top',
    ],
    ['an absolute address', 'https://example.com', undefined],
    ['an address without a scheme', '//example.com', undefined],
    ['a slash and a backslash', '/\\example.com', undefined],
    ['a slash, a tab and a slash', '/\t/example.com', undefined],
    ['a path that resolves to two slashes', '/.//example.com', undefined],
    ['an address that cannot be parsed', '/\\[', undefined],
    ['a script', 'javascript:alert(1)', undefined],
    ['a path without a slash', 'cart', undefined],
    ['an empty text', '', undefined],
    ['several paths', ['/cart', '/account'], undefined],
    ['null', null, undefined],
    ['undefined', undefined, undefined],
  ])(
    'having %s',
    (
      _: string,
      valueFixture: string | string[] | null | undefined,
      expectedResult: string | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readReturnPath(valueFixture);
        });

        it('should return the path when it is one of the storefront', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
