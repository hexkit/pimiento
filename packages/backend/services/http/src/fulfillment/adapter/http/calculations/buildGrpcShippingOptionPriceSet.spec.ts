import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcShippingOptionPriceSet } from './buildGrpcShippingOptionPriceSet.js';

describe(buildGrpcShippingOptionPriceSet, () => {
  describe('having two prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcShippingOptionPriceSet({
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

  describe('having the largest safe value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcShippingOptionPriceSet({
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
