import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRuleNotFoundError } from './TaxRuleNotFoundError.js';

describe(TaxRuleNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxRuleNotFoundError', new TaxRuleNotFoundError(), true],
      [
        'an object marked by another copy of TaxRuleNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxRuleNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxRuleNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxRuleNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
