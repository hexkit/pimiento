import { beforeAll, describe, expect, it } from 'vitest';

import { StockLocationNotFoundError } from './StockLocationNotFoundError.js';

describe(StockLocationNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a StockLocationNotFoundError', new StockLocationNotFoundError(), true],
      [
        'an object marked by another copy of StockLocationNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isStockLocationNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StockLocationNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StockLocationNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
