import { beforeAll, describe, expect, it } from 'vitest';

import { TaxCurrencyMismatchError } from './TaxCurrencyMismatchError.js';

describe(TaxCurrencyMismatchError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxCurrencyMismatchError', new TaxCurrencyMismatchError(), true],
      [
        'an object marked by another copy of TaxCurrencyMismatchError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxCurrencyMismatchError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxCurrencyMismatchError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxCurrencyMismatchError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
