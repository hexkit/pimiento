import { beforeAll, describe, expect, it } from 'vitest';

import { type StockLocation } from '@pimiento/backend-fulfillment-grpc';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildHttpStockLocation } from './buildHttpStockLocation.js';

describe(buildHttpStockLocation, () => {
  describe('having a stock location with every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpStockLocation(FulfillmentFixtures.anyStockLocation);
      });

      it('should return the stock location', () => {
        expect(result).toStrictEqual(FulfillmentFixtures.anyHttpStockLocation);
      });
    });
  });

  describe('having a stock location with only the required fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpStockLocation({
          ...FulfillmentFixtures.anyStockLocation,
          address: { address1: 'Oude School 1', countryCode: 'AW' },
        });
      });

      it('should return null for each field that is not set', () => {
        expect(result).toStrictEqual({
          ...FulfillmentFixtures.anyHttpStockLocation,
          address: {
            address1: 'Oude School 1',
            address2: null,
            city: null,
            company: null,
            countryCode: 'AW',
            phone: null,
            postalCode: null,
            provinceCode: null,
          },
        });
      });
    });
  });

  describe.each<[string, StockLocation | undefined]>([
    ['undefined', undefined],
    [
      'a stock location without an address',
      { ...FulfillmentFixtures.anyStockLocation, address: undefined },
    ],
  ])(
    'having %s',
    (_: string, stockLocationFixture: StockLocation | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            buildHttpStockLocation(stockLocationFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        it('should throw an Error', () => {
          expect(result).toStrictEqual(
            new Error(
              'The stock location service answered without a stock location, or without its address',
            ),
          );
        });
      });
    },
  );
});
