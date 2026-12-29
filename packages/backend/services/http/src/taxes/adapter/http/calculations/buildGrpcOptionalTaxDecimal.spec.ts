import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcOptionalTaxDecimal } from './buildGrpcOptionalTaxDecimal.js';

describe(buildGrpcOptionalTaxDecimal, () => {
  describe('having a decimal', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcOptionalTaxDecimal({ decimals: 2, value: 21 });
      });

      it('should return the value as a bigint', () => {
        expect(result).toStrictEqual({ decimals: 2, value: 21n });
      });
    });
  });

  describe('having null', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcOptionalTaxDecimal(null);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcOptionalTaxDecimal(undefined);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
