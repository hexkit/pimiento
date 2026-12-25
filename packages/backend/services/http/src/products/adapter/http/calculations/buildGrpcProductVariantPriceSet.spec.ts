import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcProductVariantPriceSet } from './buildGrpcProductVariantPriceSet.js';

describe(buildGrpcProductVariantPriceSet, () => {
  describe('having two prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcProductVariantPriceSet({
          prices: [
            { currencyCode: 'usd', decimals: 2, value: 1050 },
            { currencyCode: 'jpy', decimals: 0, value: 0 },
          ],
        });
      });

      it('should return the prices with bigint values', () => {
        expect(result).toStrictEqual({
          prices: [
            { currencyCode: 'usd', decimals: 2, value: 1050n },
            { currencyCode: 'jpy', decimals: 0, value: 0n },
          ],
        });
      });
    });
  });

  describe('having no prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcProductVariantPriceSet({ prices: [] });
      });

      it('should return no prices', () => {
        expect(result).toStrictEqual({ prices: [] });
      });
    });
  });

  describe('having the largest safe value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcProductVariantPriceSet({
          prices: [
            {
              currencyCode: 'usd',
              decimals: 2,
              value: Number.MAX_SAFE_INTEGER,
            },
          ],
        });
      });

      it('should keep the exact value', () => {
        expect(result).toStrictEqual({
          prices: [
            { currencyCode: 'usd', decimals: 2, value: 9_007_199_254_740_991n },
          ],
        });
      });
    });
  });
});
