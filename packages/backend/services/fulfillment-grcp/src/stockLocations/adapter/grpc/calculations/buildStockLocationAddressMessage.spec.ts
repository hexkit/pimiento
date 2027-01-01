import { beforeAll, describe, expect, it } from 'vitest';

import { type StockLocationAddress } from '@pimiento/backend-fulfillment-application';
import { type StockLocationAddress as StockLocationAddressMessage } from '@pimiento/backend-fulfillment-grpc';

import { buildStockLocationAddressMessage } from './buildStockLocationAddressMessage.js';

describe(buildStockLocationAddressMessage, () => {
  describe.each<[string, StockLocationAddress, StockLocationAddressMessage]>([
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
      {
        address1: 'Oude School 1',
        address2: undefined,
        city: undefined,
        company: undefined,
        countryCode: 'AW',
        phone: undefined,
        postalCode: undefined,
        provinceCode: undefined,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      addressFixture: StockLocationAddress,
      expected: StockLocationAddressMessage,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildStockLocationAddressMessage(addressFixture);
        });

        it('should return the expected address', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
