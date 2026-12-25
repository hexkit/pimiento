import { beforeAll, describe, expect, it } from 'vitest';

import { PriceFixtures } from '../../../../prices/adapter/http/fixtures/PriceFixtures.js';
import { buildHttpProductVariantPrice } from './buildHttpProductVariantPrice.js';

describe(buildHttpProductVariantPrice, () => {
  describe('having a price', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductVariantPrice(PriceFixtures.anyPrice);
      });

      it('should return the currency code, the decimals and the value as a number', () => {
        expect(result).toStrictEqual({
          currencyCode: 'usd',
          decimals: 2,
          value: 1050,
        });
      });
    });
  });
});
