import { beforeAll, describe, expect, it } from 'vitest';

import { StockLocationFixtures } from '../../application/fixtures/StockLocationFixtures.js';
import { type StockLocationAddress } from '../models/StockLocationAddress.js';
import { isValidStockLocationAddress } from './isValidStockLocationAddress.js';

describe(isValidStockLocationAddress, () => {
  describe.each<[string, Partial<StockLocationAddress>, boolean]>([
    ['every field', {}, true],
    [
      'only the required fields',
      {
        address2: null,
        city: null,
        company: null,
        phone: null,
        postalCode: null,
      },
      true,
    ],
    [
      'the longest fields',
      {
        address1: 'a'.repeat(255),
        address2: 'a'.repeat(255),
        city: 'a'.repeat(128),
        company: 'a'.repeat(128),
        phone: '1'.repeat(32),
        postalCode: '1'.repeat(16),
      },
      true,
    ],
    [
      'no province in a country without subdivisions',
      { countryCode: 'AW', provinceCode: null },
      true,
    ],
    [
      'no province in a country with subdivisions',
      { provinceCode: null },
      false,
    ],
    ['a province of another country', { provinceCode: 'QC' }, false],
    ['a province code with its country', { provinceCode: 'ES-M' }, false],
    ['a country code that is not assigned', { countryCode: 'XX' }, false],
    ['a blank first address line', { address1: ' ' }, false],
    ['a first address line too long', { address1: 'a'.repeat(256) }, false],
    ['a second address line too long', { address2: 'a'.repeat(256) }, false],
    ['a city too long', { city: 'a'.repeat(129) }, false],
    ['a blank city', { city: '' }, false],
    ['a company too long', { company: 'a'.repeat(129) }, false],
    ['a phone too long', { phone: '1'.repeat(33) }, false],
    ['a postal code too long', { postalCode: '1'.repeat(17) }, false],
  ])(
    'having an address with %s',
    (
      _: string,
      fieldsFixture: Partial<StockLocationAddress>,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidStockLocationAddress({
            ...StockLocationFixtures.any.address,
            ...fieldsFixture,
          });
        });

        it('should return the expected result', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
