import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildHttpShippingOption } from './buildHttpShippingOption.js';

describe(buildHttpShippingOption, () => {
  describe('having a shipping option and unordered prices', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpShippingOption(
          FulfillmentFixtures.anyShippingOption,
          [
            { currencyCode: 'usd', decimals: 2, value: 1050 },
            { currencyCode: 'eur', decimals: 2, value: 950 },
          ],
        );
      });

      it('should return the shipping option with its prices ordered by currency code', () => {
        expect(result).toStrictEqual({
          ...FulfillmentFixtures.anyHttpShippingOption,
          priceSet: {
            id: FulfillmentFixtures.anyShippingOption.priceSetId,
            prices: [
              { currencyCode: 'eur', decimals: 2, value: 950 },
              { currencyCode: 'usd', decimals: 2, value: 1050 },
            ],
          },
        });
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpShippingOption(undefined, []);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'The shipping option service answered without a shipping option',
          ),
        );
      });
    });
  });
});
