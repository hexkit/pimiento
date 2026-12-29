import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcUpdateTaxRuleRequest } from './buildGrpcUpdateTaxRuleRequest.js';

describe(buildGrpcUpdateTaxRuleRequest, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateTaxRuleRequest(TaxFixtures.anyTaxRule, {
          match: TaxFixtures.anyHttpTaxRule.match,
          name: TaxFixtures.anyHttpTaxRule.name,
          rank: TaxFixtures.anyHttpTaxRule.rank,
          treatment: TaxFixtures.anyHttpTaxRule.treatment,
          validity: TaxFixtures.anyHttpTaxRule.validity,
        });
      });

      it('should return every field', () => {
        expect(result).toStrictEqual({
          id: TaxFixtures.anyTaxRule.id,
          match: TaxFixtures.anyTaxRule.match,
          name: TaxFixtures.anyTaxRule.name,
          rank: TaxFixtures.anyTaxRule.rank,
          storeId: TaxFixtures.anyTaxRule.storeId,
          taxId: TaxFixtures.anyTaxRule.taxId,
          treatment: TaxFixtures.anyTaxRule.treatment,
          validity: TaxFixtures.anyTaxRule.validity,
        });
      });
    });
  });

  describe('having no field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateTaxRuleRequest(TaxFixtures.anyTaxRule, {});
      });

      it('should return only the identifiers', () => {
        expect(result).toStrictEqual({
          id: TaxFixtures.anyTaxRule.id,
          match: undefined,
          name: undefined,
          rank: undefined,
          storeId: TaxFixtures.anyTaxRule.storeId,
          taxId: TaxFixtures.anyTaxRule.taxId,
          treatment: undefined,
          validity: undefined,
        });
      });
    });
  });
});
