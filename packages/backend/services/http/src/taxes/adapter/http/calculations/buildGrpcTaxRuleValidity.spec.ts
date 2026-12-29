import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcTaxRuleValidity } from './buildGrpcTaxRuleValidity.js';

describe(buildGrpcTaxRuleValidity, () => {
  describe('having both dates', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxRuleValidity({
          from: '2027-01-01',
          to: '2028-01-01',
        });
      });

      it('should return both dates', () => {
        expect(result).toStrictEqual({ from: '2027-01-01', to: '2028-01-01' });
      });
    });
  });

  describe('having null dates', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxRuleValidity({ from: null, to: null });
      });

      it('should return them unset', () => {
        expect(result).toStrictEqual({ from: undefined, to: undefined });
      });
    });
  });

  describe('having no dates', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxRuleValidity({});
      });

      it('should return them unset', () => {
        expect(result).toStrictEqual({ from: undefined, to: undefined });
      });
    });
  });
});
