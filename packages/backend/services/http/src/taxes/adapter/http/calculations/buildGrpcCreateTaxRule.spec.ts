import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcCreateTaxRule } from './buildGrpcCreateTaxRule.js';

describe(buildGrpcCreateTaxRule, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateTaxRule(TaxFixtures.anyTaxRule.taxId, {
          match: TaxFixtures.anyHttpTaxRule.match,
          name: TaxFixtures.anyHttpTaxRule.name,
          rank: TaxFixtures.anyHttpTaxRule.rank,
          treatment: TaxFixtures.anyHttpTaxRule.treatment,
          validity: TaxFixtures.anyHttpTaxRule.validity,
        });
      });

      it('should return every field', () => {
        expect(result).toStrictEqual({
          match: TaxFixtures.anyTaxRule.match,
          name: TaxFixtures.anyTaxRule.name,
          rank: TaxFixtures.anyTaxRule.rank,
          taxId: TaxFixtures.anyTaxRule.taxId,
          treatment: TaxFixtures.anyTaxRule.treatment,
          validity: TaxFixtures.anyTaxRule.validity,
        });
      });
    });
  });

  describe('having only the required fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateTaxRule(TaxFixtures.anyTaxRule.taxId, {
          name: TaxFixtures.anyHttpTaxRule.name,
          rank: TaxFixtures.anyHttpTaxRule.rank,
          treatment: TaxFixtures.anyHttpTaxRule.treatment,
        });
      });

      it('should return an empty match and an open validity', () => {
        expect(result).toStrictEqual({
          match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
          name: TaxFixtures.anyTaxRule.name,
          rank: TaxFixtures.anyTaxRule.rank,
          taxId: TaxFixtures.anyTaxRule.taxId,
          treatment: TaxFixtures.anyTaxRule.treatment,
          validity: { from: undefined, to: undefined },
        });
      });
    });
  });
});
