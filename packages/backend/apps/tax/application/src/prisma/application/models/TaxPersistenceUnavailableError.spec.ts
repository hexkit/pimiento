import { beforeAll, describe, expect, it } from 'vitest';

import { TaxPersistenceUnavailableError } from './TaxPersistenceUnavailableError.js';

describe(TaxPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a TaxPersistenceUnavailableError',
        new TaxPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of TaxPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
