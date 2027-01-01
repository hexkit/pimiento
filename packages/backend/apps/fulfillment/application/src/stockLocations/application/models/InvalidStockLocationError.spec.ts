import { beforeAll, describe, expect, it } from 'vitest';

import { InvalidStockLocationError } from './InvalidStockLocationError.js';

describe(InvalidStockLocationError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a InvalidStockLocationError', new InvalidStockLocationError(), true],
      [
        'an object marked by another copy of InvalidStockLocationError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isInvalidStockLocationError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'InvalidStockLocationError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = InvalidStockLocationError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
