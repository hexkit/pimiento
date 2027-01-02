import { beforeAll, describe, expect, it } from 'vitest';

import { buildHttpLowestPrice } from './buildHttpLowestPrice.js';

describe(buildHttpLowestPrice, () => {
  describe('having a price', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpLowestPrice({
          amount: { decimals: 2, value: 1999n },
          currencyCode: 'eur',
        });
      });

      it('should return the price', () => {
        expect(result).toStrictEqual({
          currencyCode: 'eur',
          decimals: 2,
          value: 1999,
        });
      });
    });
  });

  describe('having a price without an amount', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpLowestPrice({ amount: undefined, currencyCode: 'eur' });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error('The product service answered a price without an amount'),
        );
      });
    });
  });
});
