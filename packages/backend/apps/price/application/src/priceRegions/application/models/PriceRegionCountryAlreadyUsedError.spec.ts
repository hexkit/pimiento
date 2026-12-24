import { beforeAll, describe, expect, it } from 'vitest';

import { PriceRegionCountryAlreadyUsedError } from './PriceRegionCountryAlreadyUsedError.js';

describe(PriceRegionCountryAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PriceRegionCountryAlreadyUsedError',
        new PriceRegionCountryAlreadyUsedError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of PriceRegionCountryAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isPriceRegionCountryAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceRegionCountryAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceRegionCountryAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
