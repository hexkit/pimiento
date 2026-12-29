import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRule, type TaxScope } from '@pimiento/backend-http';

import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import { describeTaxRule } from './describeTaxRule.ts';

describe(describeTaxRule, () => {
  describe.each<[string, TaxRule, TaxScope, string]>([
    [
      'no match of a line tax',
      TaxRuleFixtures.any,
      'line',
      '5.2% on every line',
    ],
    [
      'no match of an order tax',
      TaxRuleFixtures.any,
      'order',
      '5.2% on every order',
    ],
    [
      'every match',
      TaxRuleFixtures.withEveryMatch,
      'line',
      '5.2% for Books, when the buyer is a business, with “Valid VAT number” met, from 1 January 2027, before 1 January 2028',
    ],
  ])(
    'having %s',
    (
      _: string,
      taxRuleFixture: TaxRule,
      scopeFixture: TaxScope,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeTaxRule(
            taxRuleFixture,
            scopeFixture,
            TaxAdministrationFixtures.anyChoices,
          );
        });

        it('should describe the tax rule', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
