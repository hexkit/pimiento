import { beforeAll, describe, expect, it } from 'vitest';

import { type StockLocationAddress } from '@pimiento/backend-fulfillment-grpc';
import { type StockLocationAddressCreation } from '@pimiento/backend-http';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildGrpcStockLocationAddress } from './buildGrpcStockLocationAddress.js';

const REQUIRED_FIELDS_ADDRESS_FIXTURE: StockLocationAddress = {
  address1: 'Oude School 1',
  address2: undefined,
  city: undefined,
  company: undefined,
  countryCode: 'AW',
  phone: undefined,
  postalCode: undefined,
  provinceCode: undefined,
};

describe(buildGrpcStockLocationAddress, () => {
  describe.each<[string, StockLocationAddressCreation, unknown]>([
    [
      'every field',
      FulfillmentFixtures.anyStockLocationCreation.address,
      FulfillmentFixtures.anyStockLocation.address,
    ],
    [
      'only the required fields',
      { address1: 'Oude School 1', countryCode: 'AW' },
      REQUIRED_FIELDS_ADDRESS_FIXTURE,
    ],
    [
      'null in every optional field',
      {
        address1: 'Oude School 1',
        address2: null,
        city: null,
        company: null,
        countryCode: 'AW',
        phone: null,
        postalCode: null,
        provinceCode: null,
      },
      REQUIRED_FIELDS_ADDRESS_FIXTURE,
    ],
  ])(
    'having an address with %s',
    (
      _: string,
      addressFixture: StockLocationAddressCreation,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGrpcStockLocationAddress(addressFixture);
        });

        it('should return the gRPC address', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
