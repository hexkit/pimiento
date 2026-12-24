import { beforeAll, describe, expect, it } from 'vitest';

import { PriceRegionNotFoundError } from './PriceRegionNotFoundError.js';

describe(PriceRegionNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PriceRegionNotFoundError',
        new PriceRegionNotFoundError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of PriceRegionNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isPriceRegionNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceRegionNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceRegionNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
