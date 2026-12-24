import { beforeAll, describe, expect, it } from 'vitest';

import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { buildHttpCurrency } from './buildHttpCurrency.js';

describe(buildHttpCurrency, () => {
  describe('having a currency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCurrency(PriceFixtures.anyCurrency);
      });

      it('should return the currency without its identifier', () => {
        expect(result).toStrictEqual({
          code: 'usd',
          decimalDigits: 2,
          name: 'US Dollar',
          nativeSymbol: '$',
          symbol: 'US$',
        });
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpCurrency(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The currency service answered without a currency'),
        );
      });
    });
  });
});
