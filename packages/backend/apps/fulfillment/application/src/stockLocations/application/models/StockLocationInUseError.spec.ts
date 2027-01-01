import { beforeAll, describe, expect, it } from 'vitest';

import { StockLocationInUseError } from './StockLocationInUseError.js';

describe(StockLocationInUseError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a StockLocationInUseError', new StockLocationInUseError(), true],
      [
        'an object marked by another copy of StockLocationInUseError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isStockLocationInUseError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StockLocationInUseError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StockLocationInUseError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
