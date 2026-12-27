import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRuleRankAlreadyUsedError } from './TaxRuleRankAlreadyUsedError.js';

describe(TaxRuleRankAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a TaxRuleRankAlreadyUsedError',
        new TaxRuleRankAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of TaxRuleRankAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxRuleRankAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxRuleRankAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxRuleRankAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
