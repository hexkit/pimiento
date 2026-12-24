import { beforeAll, describe, expect, it } from 'vitest';

import { PriceRegionInvalidError } from './PriceRegionInvalidError.js';

describe(PriceRegionInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a PriceRegionInvalidError', new PriceRegionInvalidError(), true],
      [
        'an object marked by another copy of PriceRegionInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isPriceRegionInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceRegionInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceRegionInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
