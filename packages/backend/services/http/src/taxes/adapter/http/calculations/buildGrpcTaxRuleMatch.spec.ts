import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcTaxRuleMatch } from './buildGrpcTaxRuleMatch.js';

describe(buildGrpcTaxRuleMatch, () => {
  describe('having a match', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxRuleMatch(TaxFixtures.anyHttpTaxRule.match);
      });

      it('should return the match', () => {
        expect(result).toStrictEqual(TaxFixtures.anyTaxRule.match);
      });
    });
  });

  describe('having no lists', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxRuleMatch({});
      });

      it('should return empty lists', () => {
        expect(result).toStrictEqual({
          conditions: [],
          taxClassIds: [],
          taxRequirementIds: [],
        });
      });
    });
  });
});
