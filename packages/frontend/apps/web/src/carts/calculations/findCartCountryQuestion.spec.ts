import { beforeAll, describe, expect, it } from 'vitest';

import { type Cart } from '@pimiento/backend-http';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import { findCartCountryQuestion } from './findCartCountryQuestion.ts';

describe(findCartCountryQuestion, () => {
  describe.each<
    [string, Cart, CartCountryAgreement, CartCountryQuestion | undefined]
  >([
    [
      'a cart for the country, and no agreement',
      CartFixtures.withShippingAddress,
      'none',
      undefined,
    ],
    [
      'a cart for another country, and no agreement',
      CartFixtures.withCountryUs,
      'none',
      { cartCountryCode: 'US', isShippingAddressRemoved: false },
    ],
    [
      'a cart for another country, and an agreement to change it',
      CartFixtures.withCountryUs,
      'country',
      undefined,
    ],
    [
      'a cart for another country with an address, and an agreement to change only the country',
      CartFixtures.withCountryUsAndShippingAddress,
      'country',
      { cartCountryCode: 'US', isShippingAddressRemoved: true },
    ],
    [
      'a cart for another country with an address, and an agreement to both',
      CartFixtures.withCountryUsAndShippingAddress,
      'country-and-address',
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      cartFixture: Cart,
      agreementFixture: CartCountryAgreement,
      expectedResult: CartCountryQuestion | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findCartCountryQuestion(cartFixture, 'PT', agreementFixture);
        });

        it('should return what the shopper has not agreed to', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
