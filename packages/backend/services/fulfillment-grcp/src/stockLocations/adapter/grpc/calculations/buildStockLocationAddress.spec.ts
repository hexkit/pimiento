import { beforeAll, describe, expect, it } from 'vitest';

import { type StockLocationAddress } from '@pimiento/backend-fulfillment-application';
import { type StockLocationAddress as StockLocationAddressMessage } from '@pimiento/backend-fulfillment-grpc';

import { buildStockLocationAddress } from './buildStockLocationAddress.js';

describe(buildStockLocationAddress, () => {
  describe.each<
    [string, StockLocationAddressMessage | undefined, StockLocationAddress]
  >([
    [
      'every field',
      {
        address1: 'Calle de Alcalá 1',
        address2: 'Nave 2',
        city: 'Madrid',
        company: 'Pimiento',
        countryCode: 'ES',
        phone: '+34910000000',
        postalCode: '28014',
        provinceCode: 'M',
      },
      {
        address1: 'Calle de Alcalá 1',
        address2: 'Nave 2',
        city: 'Madrid',
        company: 'Pimiento',
        countryCode: 'ES',
        phone: '+34910000000',
        postalCode: '28014',
        provinceCode: 'M',
      },
    ],
    [
      'only the required fields',
      { address1: 'Oude School 1', countryCode: 'AW' },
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
    ],
    [
      'no address',
      undefined,
      {
        address1: '',
        address2: null,
        city: null,
        company: null,
        countryCode: '',
        phone: null,
        postalCode: null,
        provinceCode: null,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      addressFixture: StockLocationAddressMessage | undefined,
      expected: StockLocationAddress,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildStockLocationAddress(addressFixture);
        });

        it('should return the expected address', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
