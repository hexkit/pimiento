import { beforeAll, describe, expect, it } from 'vitest';

import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { isValidTaxAddress } from './isValidTaxAddress.js';

describe(isValidTaxAddress, () => {
  describe.each<[string, Partial<TaxAddress>, boolean]>([
    ['nothing known', {}, true],
    ['a country', { countryCode: 'ES' }, true],
    [
      'a province of the country',
      { countryCode: 'ES', provinceCode: 'M' },
      true,
    ],
    ['every field', TaxableOrderFixtures.madrid, true],
    ['a country in lower case', { countryCode: 'es' }, false],
    [
      'a province of another country',
      { countryCode: 'ES', provinceCode: 'NY' },
      false,
    ],
    ['a province without its country', { provinceCode: 'M' }, false],
    ['a blank city', { city: ' ' }, false],
    ['a blank postal code', { postalCode: '' }, false],
  ])(
    'having %s',
    (_: string, addressFixture: Partial<TaxAddress>, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxAddress({
            ...TaxAddressFixtures.empty,
            ...addressFixture,
          });
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
