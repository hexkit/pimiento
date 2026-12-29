import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildHttpTaxRule } from './buildHttpTaxRule.js';

describe(buildHttpTaxRule, () => {
  describe('having a tax rule', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpTaxRule(TaxFixtures.anyTaxRule);
      });

      it('should return the tax rule', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxRule);
      });
    });
  });

  describe('having a tax rule without a match or a validity', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpTaxRule({
          ...TaxFixtures.anyTaxRule,
          match: undefined,
          validity: undefined,
        });
      });

      it('should return empty lists and open dates', () => {
        expect(result).toStrictEqual({
          ...TaxFixtures.anyHttpTaxRule,
          match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
          validity: { from: null, to: null },
        });
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpTaxRule(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered without a tax rule'),
        );
      });
    });
  });
});
