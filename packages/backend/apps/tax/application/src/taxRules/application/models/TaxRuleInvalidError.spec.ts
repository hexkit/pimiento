import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRuleInvalidError } from './TaxRuleInvalidError.js';

describe(TaxRuleInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxRuleInvalidError', new TaxRuleInvalidError(), true],
      [
        'an object marked by another copy of TaxRuleInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxRuleInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxRuleInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxRuleInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
