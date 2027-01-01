import { beforeAll, describe, expect, it } from 'vitest';

import { type StockLocationAddress } from '@pimiento/backend-http';

import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { describeStockLocationAddress } from './describeStockLocationAddress.ts';

describe(describeStockLocationAddress, () => {
  describe.each<[string, StockLocationAddress, string]>([
    [
      'every field',
      { ...StockLocationFixtures.any.address, address2: 'Dock 4' },
      'Muelle de Uribitarte 1, Dock 4, 48001 Bilbao, Bizkaia, Spain',
    ],
    [
      'only a street and a country',
      {
        address1: 'Caya Betico Croes 1',
        address2: null,
        city: null,
        company: null,
        countryCode: 'AW',
        phone: null,
        postalCode: null,
        provinceCode: null,
      },
      'Caya Betico Croes 1, Aruba',
    ],
  ])(
    'having %s',
    (_: string, addressFixture: StockLocationAddress, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeStockLocationAddress(addressFixture);
        });

        it('should return the address in one line', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
