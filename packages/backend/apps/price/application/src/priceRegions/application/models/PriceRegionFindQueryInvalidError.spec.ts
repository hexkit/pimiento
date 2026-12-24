import { beforeAll, describe, expect, it } from 'vitest';

import { PriceRegionFindQueryInvalidError } from './PriceRegionFindQueryInvalidError.js';

describe(PriceRegionFindQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PriceRegionFindQueryInvalidError',
        new PriceRegionFindQueryInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of PriceRegionFindQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isPriceRegionFindQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceRegionFindQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceRegionFindQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
