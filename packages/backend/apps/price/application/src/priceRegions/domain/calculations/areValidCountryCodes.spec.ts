import { beforeAll, describe, expect, it } from 'vitest';

import { areValidCountryCodes } from './areValidCountryCodes.js';

describe(areValidCountryCodes, () => {
  describe.each<[string, readonly string[], boolean]>([
    ['no country codes', [], true],
    ['distinct ISO 3166-1 alpha-2 codes', ['ES', 'FR'], true],
    ['a repeated country code', ['ES', 'ES'], false],
    ['a lowercase country code', ['es'], false],
    ['an alpha-3 country code', ['ESP'], false],
    ['a country code that is not assigned', ['ES', 'XX'], false],
  ])(
    'having %s',
    (_: string, countryCodesFixture: readonly string[], expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areValidCountryCodes(countryCodesFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
