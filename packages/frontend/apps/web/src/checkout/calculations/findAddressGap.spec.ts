import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAddress } from '@pimiento/backend-http';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type AddressGap } from '../models/AddressGap.ts';
import { type AddressKind } from '../models/AddressKind.ts';
import { findAddressGap } from './findAddressGap.ts';

describe(findAddressGap, () => {
  describe.each<
    [string, AddressKind, Partial<CartAddress>, boolean, AddressGap | undefined]
  >([
    ['a whole address', 'shipping', {}, false, undefined],
    [
      'no country',
      'billing',
      { countryCode: '', provinceCode: null },
      false,
      'billing-country-missing',
    ],
    [
      'no region in a country that has some',
      'shipping',
      { provinceCode: null },
      false,
      'shipping-region-missing',
    ],
    [
      'no region in a country without any',
      'shipping',
      { countryCode: 'PR', provinceCode: null },
      false,
      undefined,
    ],
    [
      'no postal code',
      'shipping',
      { postalCode: null },
      false,
      'shipping-postal-code-missing',
    ],
    [
      'no postal code, and a shopper who says that there is none',
      'shipping',
      { postalCode: null },
      true,
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      kindFixture: AddressKind,
      addressFixture: Partial<CartAddress>,
      hasNoPostalCodeFixture: boolean,
      expectedResult: AddressGap | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findAddressGap(kindFixture, {
            address: { ...CheckoutFixtures.bilbaoAddress, ...addressFixture },
            hasNoPostalCode: hasNoPostalCodeFixture,
          });
        });

        it('should return what is missing', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
