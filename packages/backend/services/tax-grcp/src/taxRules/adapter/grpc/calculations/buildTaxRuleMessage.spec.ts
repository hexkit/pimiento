import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRule } from '@pimiento/backend-tax-application';

import { TaxRuleGrpcFixtures } from '../fixtures/TaxRuleGrpcFixtures.js';
import { buildTaxRuleMessage } from './buildTaxRuleMessage.js';

describe(buildTaxRuleMessage, () => {
  describe.each<[string, TaxRule, unknown]>([
    [
      'a taxRule',
      TaxRuleGrpcFixtures.taxRule,
      TaxRuleGrpcFixtures.taxRuleMessage,
    ],
    [
      'an open validity',
      { ...TaxRuleGrpcFixtures.taxRule, validity: { from: null, to: null } },
      {
        ...TaxRuleGrpcFixtures.taxRuleMessage,
        validity: { from: undefined, to: undefined },
      },
    ],
  ])('having %s', (_: string, taxRuleFixture: TaxRule, expected: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxRuleMessage(taxRuleFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
