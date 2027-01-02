import { beforeAll, describe, expect, it } from 'vitest';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type AddressDraft } from '../models/AddressDraft.ts';
import { type AddressKind } from '../models/AddressKind.ts';
import { readAddressDraft } from './readAddressDraft.ts';

function buildFormData(fields: Readonly<Record<string, string>>): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
}

describe(readAddressDraft, () => {
  describe.each<
    [string, Readonly<Record<string, string>>, AddressKind, AddressDraft]
  >([
    [
      'every field of the shipping address, with spaces around',
      {
        'shipping.address1': ' Gran Vía 1 ',
        'shipping.address2': ' 3 B ',
        'shipping.city': ' Bilbao ',
        'shipping.company': ' Analytical Engines ',
        'shipping.countryCode': 'ES',
        'shipping.firstName': ' Ada ',
        'shipping.lastName': ' Lovelace ',
        'shipping.phone': ' +34 600 000 000 ',
        'shipping.postalCode': ' 48001 ',
        'shipping.provinceCode': 'BI',
      },
      'shipping',
      { address: CheckoutFixtures.bilbaoAddress, hasNoPostalCode: false },
    ],
    [
      'the required fields of the billing address, and blank ones',
      {
        'billing.address1': 'Gran Vía 1',
        'billing.address2': ' ',
        'billing.city': 'Bilbao',
        'billing.company': '',
        'billing.countryCode': 'ES',
        'billing.firstName': 'Ada',
        'billing.lastName': 'Lovelace',
        'billing.postalCode': ' ',
        'shipping.firstName': 'Charles',
      },
      'billing',
      {
        address: {
          ...CheckoutFixtures.bilbaoAddress,
          address2: null,
          company: null,
          phone: null,
          postalCode: null,
          provinceCode: null,
        },
        hasNoPostalCode: false,
      },
    ],
    [
      'an address that has no postal code',
      {
        'shipping.address1': 'Gran Vía 1',
        'shipping.city': 'Bilbao',
        'shipping.countryCode': 'ES',
        'shipping.firstName': 'Ada',
        'shipping.hasNoPostalCode': 'true',
        'shipping.lastName': 'Lovelace',
        'shipping.provinceCode': 'BI',
      },
      'shipping',
      {
        address: {
          ...CheckoutFixtures.bilbaoAddress,
          address2: null,
          company: null,
          phone: null,
          postalCode: null,
        },
        hasNoPostalCode: true,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      fieldsFixture: Readonly<Record<string, string>>,
      kindFixture: AddressKind,
      expectedResult: AddressDraft,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readAddressDraft(buildFormData(fieldsFixture), kindFixture);
        });

        it('should return the address', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
