import 'server-only';

import {
  type Cart,
  type CartAddress,
  type CartPage,
  type CartShippingMethodCreation,
  type CartShippingOption,
  type CartShippingOptionPage,
  type CartUpdate,
} from '@pimiento/backend-http';

import { buildCartApiPath } from '../../carts/calculations/buildCartApiPath.ts';
import { CARTS_API_PATH } from '../../carts/data/cartsApiPath.ts';
import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';

const LAST_CART_COUNT: number = 10;

/** It replaces the shipping method of the same items. */
export async function addShippingMethod(
  accessToken: string,
  cartId: string,
  shippingOptionId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const shippingMethodCreation: CartShippingMethodCreation = {
    shippingOptionId,
  };

  return postToHttpApi(
    httpApiUrl,
    `${buildCartApiPath(cartId)}/shipping-methods`,
    shippingMethodCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteShippingMethod(
  accessToken: string,
  cartId: string,
  shippingMethodId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildCartApiPath(cartId)}/shipping-methods/${encodeURIComponent(shippingMethodId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

/** Answers `cart-not-found` for a cart of someone else too. */
export async function findCart(
  accessToken: string,
  cartId: string,
): Promise<HttpApiResult<Cart>> {
  const result: HttpApiResult<Cart[]> = await searchCarts(
    accessToken,
    new URLSearchParams({ ids: cartId }),
  );

  if (!result.isSuccess) {
    return result;
  }

  const [cart]: Cart[] = result.value;

  return cart === undefined
    ? { code: 'cart-not-found', isSuccess: false }
    : { isSuccess: true, value: cart };
}

/** Newest first, the completed ones too. */
export async function listLastCarts(
  accessToken: string,
): Promise<HttpApiResult<Cart[]>> {
  return searchCarts(
    accessToken,
    new URLSearchParams({ pageSize: LAST_CART_COUNT.toString() }),
  );
}

export async function listShippingOptions(
  accessToken: string,
  cartId: string,
): Promise<HttpApiResult<CartShippingOption[]>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return readEveryHttpApiPage(async (page: number, pageSize: number) =>
    getFromHttpApi<CartShippingOptionPage>(
      httpApiUrl,
      `${buildCartApiPath(cartId)}/shipping-options?page=${page.toString()}&pageSize=${pageSize.toString()}`,
      buildHttpApiBearerHeaders(accessToken),
    ),
  );
}

/** Without a billing address, the cart is billed to its shipping address. */
export async function updateAddresses(
  accessToken: string,
  cartId: string,
  shippingAddress: CartAddress,
  billingAddress: CartAddress | null,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const cartUpdate: CartUpdate = { billingAddress, shippingAddress };

  return patchToHttpApi(
    httpApiUrl,
    buildCartApiPath(cartId),
    cartUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}

async function searchCarts(
  accessToken: string,
  query: URLSearchParams,
): Promise<HttpApiResult<Cart[]>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const result: HttpApiResult<CartPage> = await getFromHttpApi<CartPage>(
    httpApiUrl,
    `${CARTS_API_PATH}?${query.toString()}`,
    buildHttpApiBearerHeaders(accessToken),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
