import { beforeAll, describe, expect, it } from 'vitest';

import { isValidHttpUrl } from './isValidHttpUrl.js';

describe(isValidHttpUrl, () => {
  describe.each<[string, string, boolean]>([
    ['an HTTPS URL', 'https://cdn.example.com/a.png', true],
    ['an HTTP URL', 'http://cdn.example.com/a.png', true],
    ['another scheme', 'javascript:alert(1)', false],
    ['a space', 'https://cdn.example.com/a b.png', false],
    ['a URL above 2048 characters', `https://${'a'.repeat(2048)}`, false],
    ['a null character', 'https://cdn.example.com/\0', false],
  ])('having %s', (_: string, urlFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidHttpUrl(urlFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
