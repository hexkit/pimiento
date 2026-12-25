import { beforeAll, describe, expect, it } from 'vitest';

import { isValidCountryCode } from './isValidCountryCode.js';

describe(isValidCountryCode, () => {
  describe.each<[string, string, boolean]>([
    ['an assigned code', 'ES', true],
    ['a lowercase code', 'es', false],
    ['an unassigned code', 'XX', false],
  ])(
    'having %s',
    (_: string, countryCodeFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidCountryCode(countryCodeFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
