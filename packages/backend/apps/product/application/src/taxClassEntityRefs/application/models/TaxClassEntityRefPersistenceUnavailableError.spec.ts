import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassEntityRefPersistenceUnavailableError } from './TaxClassEntityRefPersistenceUnavailableError.js';

describe(TaxClassEntityRefPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a TaxClassEntityRefPersistenceUnavailableError',
        new TaxClassEntityRefPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of TaxClassEntityRefPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isTaxClassEntityRefPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxClassEntityRefPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result =
            TaxClassEntityRefPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
