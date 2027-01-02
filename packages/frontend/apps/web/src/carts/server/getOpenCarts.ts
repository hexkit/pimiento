import 'server-only';

import {
  type Cart,
  type CartPage,
  type StoreCountry,
} from '@pimiento/backend-http';

import { listStoreCountries } from '../../countries/server/listStoreCountries.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { CART_PAGE_SIZE } from '../models/cartLimits.ts';
import { type OpenCart } from '../models/OpenCart.ts';
import { type OpenCartPage } from '../models/OpenCartPage.ts';
import { listOpenCarts } from './cartHttpApi.ts';

export async function getOpenCarts(
  page: number,
  returnPath: string,
): Promise<HttpApiResult<OpenCartPage>> {
  const result: HttpApiResult<CartPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<CartPage>> =>
      listOpenCarts(accessToken, page),
    returnPath,
  );

  if (!result.isSuccess) {
    return result;
  }

  const carts: (OpenCart | undefined)[] = await Promise.all(
    result.value.items.map(buildOpenCart),
  );

  return {
    isSuccess: true,
    value: {
      carts: carts.filter(
        (cart: OpenCart | undefined): cart is OpenCart => cart !== undefined,
      ),
      hasNextPage: result.value.items.length === CART_PAGE_SIZE,
      page,
    },
  };
}

async function buildOpenCart(cart: Cart): Promise<OpenCart | undefined> {
  if (cart.store.name === null) {
    return undefined;
  }

  const countriesResult: HttpApiResult<StoreCountry[]> =
    await listStoreCountries(cart.store.id);

  return {
    cart,
    storeCountries: countriesResult.isSuccess
      ? countriesResult.value
      : undefined,
    storeName: cart.store.name,
  };
}
