import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxAddress as TaxAddressMessage } from '@pimiento/backend-tax-grpc';

import { readTaxAddress } from './readTaxAddress.js';

describe(readTaxAddress, () => {
  describe.each<[string, TaxAddressMessage | undefined, unknown]>([
    [
      'no address',
      undefined,
      { city: null, countryCode: null, postalCode: null, provinceCode: null },
    ],
    [
      'an address',
      {
        city: 'Madrid',
        countryCode: 'ES',
        postalCode: '28013',
        provinceCode: 'M',
      },
      {
        city: 'Madrid',
        countryCode: 'ES',
        postalCode: '28013',
        provinceCode: 'M',
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: TaxAddressMessage | undefined,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxAddress(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
