import { beforeAll, describe, expect, it } from 'vitest';

import { StockLocationPersistenceUnavailableError } from './StockLocationPersistenceUnavailableError.js';

describe(StockLocationPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a StockLocationPersistenceUnavailableError',
        new StockLocationPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of StockLocationPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isStockLocationPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StockLocationPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StockLocationPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
