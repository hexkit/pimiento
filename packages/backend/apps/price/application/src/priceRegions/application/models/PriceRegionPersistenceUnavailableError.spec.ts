import { beforeAll, describe, expect, it } from 'vitest';

import { PriceRegionPersistenceUnavailableError } from './PriceRegionPersistenceUnavailableError.js';

describe(PriceRegionPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PriceRegionPersistenceUnavailableError',
        new PriceRegionPersistenceUnavailableError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of PriceRegionPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isPriceRegionPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceRegionPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceRegionPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
