import { beforeAll, describe, expect, it } from 'vitest';

import { CartAddressFixtures } from '../../application/fixtures/CartAddressFixtures.js';
import { type CartAddress } from '../models/CartAddress.js';
import { isValidCartAddress } from './isValidCartAddress.js';

describe(isValidCartAddress, () => {
  describe.each<[string, CartAddress, boolean]>([
    ['an address', CartAddressFixtures.any, true],
    [
      'only the required fields',
      CartAddressFixtures.withRequiredFieldsOnly,
      true,
    ],
    [
      'a country without provinces',
      CartAddressFixtures.withCountryWithoutProvinces,
      true,
    ],
    [
      'no province code in a country with provinces',
      { ...CartAddressFixtures.any, provinceCode: null },
      false,
    ],
    [
      'a province of another country',
      { ...CartAddressFixtures.any, provinceCode: 'NY' },
      false,
    ],
    [
      'an unknown country',
      { ...CartAddressFixtures.any, countryCode: 'XX' },
      false,
    ],
    ['no city', { ...CartAddressFixtures.any, city: '' }, false],
    [
      'a blank first name',
      { ...CartAddressFixtures.any, firstName: ' ' },
      false,
    ],
    [
      'a first name of 129 characters',
      { ...CartAddressFixtures.any, firstName: 'a'.repeat(129) },
      false,
    ],
    [
      'a last name of 129 characters',
      { ...CartAddressFixtures.any, lastName: 'a'.repeat(129) },
      false,
    ],
    [
      'a company of 129 characters',
      { ...CartAddressFixtures.any, company: 'a'.repeat(129) },
      false,
    ],
    [
      'a first line of 256 characters',
      { ...CartAddressFixtures.any, address1: 'a'.repeat(256) },
      false,
    ],
    [
      'a blank second line',
      { ...CartAddressFixtures.any, address2: '' },
      false,
    ],
    [
      'a postal code of 17 characters',
      { ...CartAddressFixtures.any, postalCode: '1'.repeat(17) },
      false,
    ],
    [
      'a phone of 33 characters',
      { ...CartAddressFixtures.any, phone: '1'.repeat(33) },
      false,
    ],
  ])('having %s', (_: string, valueFixture: CartAddress, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidCartAddress(valueFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
