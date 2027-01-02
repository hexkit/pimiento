import 'server-only';

import {
  type Cart,
  type CartAddress,
  type StoreCountry,
} from '@pimiento/backend-http';

import { listOtherCountries } from '../../countries/calculations/listOtherCountries.ts';
import { listStoreCountries } from '../../countries/server/listStoreCountries.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { findOpenSection } from '../calculations/findOpenSection.ts';
import { findSuggestedAddress } from '../calculations/findSuggestedAddress.ts';
import { type Checkout } from '../models/Checkout.ts';
import { type CheckoutSection } from '../models/CheckoutSection.ts';
import { type CheckoutStep } from '../models/CheckoutStep.ts';
import {
  findCart,
  listLastCarts,
  listShippingOptions,
} from './checkoutHttpApi.ts';

/** A completed cart, and one whose store is gone, count as not found. */
export async function getCheckout(
  accessToken: string,
  cartId: string,
  step: CheckoutStep | undefined,
): Promise<HttpApiResult<Checkout>> {
  const result: HttpApiResult<Cart> = await findCart(accessToken, cartId);

  if (!result.isSuccess) {
    return result;
  }

  const cart: Cart = result.value;

  return cart.completedAt !== null || cart.store.name === null
    ? { code: 'cart-not-found', isSuccess: false }
    : {
        isSuccess: true,
        value: await buildCheckout(accessToken, cart, cart.store.name, step),
      };
}

async function buildCheckout(
  accessToken: string,
  cart: Cart,
  storeName: string,
  step: CheckoutStep | undefined,
): Promise<Checkout> {
  const openSection: CheckoutSection = findOpenSection(cart, step);

  switch (openSection) {
    case 'address': {
      const [canChangeCountry, suggestedAddress]: [
        boolean,
        CartAddress | undefined,
      ] = await Promise.all([
        checkCountryCanChange(cart),
        suggestAddress(accessToken, cart),
      ]);

      return {
        canChangeCountry,
        cart,
        openSection,
        storeName,
        suggestedAddress,
      };
    }
    case 'delivery':
      return {
        cart,
        openSection,
        shippingOptionsResult: await listShippingOptions(accessToken, cart.id),
        storeName,
      };
    case 'items':
    case 'review':
      return { cart, openSection, storeName };
  }
}

async function checkCountryCanChange({
  countryCode,
  store,
}: Cart): Promise<boolean> {
  const result: HttpApiResult<StoreCountry[]> = await listStoreCountries(
    store.id,
  );

  return (
    !result.isSuccess ||
    listOtherCountries(result.value, countryCode).length > 0
  );
}

/** The form starts empty when the carts cannot be read. */
async function suggestAddress(
  accessToken: string,
  { countryCode, shippingAddress }: Cart,
): Promise<CartAddress | undefined> {
  if (shippingAddress !== null) {
    return undefined;
  }

  const result: HttpApiResult<Cart[]> = await listLastCarts(accessToken);

  return result.isSuccess
    ? findSuggestedAddress(result.value, countryCode)
    : undefined;
}
