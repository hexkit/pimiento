import { beforeAll, describe, expect, it } from 'vitest';

import { PriceSetPersistenceUnavailableError } from './PriceSetPersistenceUnavailableError.js';

describe(PriceSetPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PriceSetPersistenceUnavailableError',
        new PriceSetPersistenceUnavailableError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of PriceSetPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isPriceSetPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceSetPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceSetPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
