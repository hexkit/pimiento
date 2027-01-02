import 'server-only';

import {
  type Cart,
  type CartItemCreation,
  type CartPage,
  type CartUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import { CART_PAGE_SIZE } from '../models/cartLimits.ts';

const CARTS_PATH: string = '/v1/carts';
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function addCartItem(
  accessToken: string,
  cartId: string,
  { countryCode, productVariantId, quantity }: CartItemChoice,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const cartItemCreation: CartItemCreation = {
    countryCode,
    productVariantId,
    quantity,
  };

  return postToHttpApi(
    httpApiUrl,
    `${buildCartPath(cartId)}/items`,
    cartItemCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

/** The API refuses the country while the cart has a shipping address in another one. */
export async function changeCartCountry(
  accessToken: string,
  cartId: string,
  countryCode: string,
  isShippingAddressRemoved: boolean,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const cartUpdate: CartUpdate = {
    countryCode,
    ...(isShippingAddressRemoved ? { shippingAddress: null } : {}),
  };

  return patchToHttpApi(
    httpApiUrl,
    buildCartPath(cartId),
    cartUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function createCart(
  accessToken: string,
  storeId: string,
  countryCode: string,
): Promise<HttpApiResult<Cart>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<Cart>(
    httpApiUrl,
    CARTS_PATH,
    { countryCode, storeId },
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteCartItem(
  accessToken: string,
  cartId: string,
  cartItemId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    buildCartItemPath(cartId, cartItemId),
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function findOpenCart(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<Cart | undefined>> {
  const result: HttpApiResult<CartPage> = await searchOpenCarts(
    accessToken,
    new URLSearchParams({
      pageSize: SINGLE_ITEM_PAGE_SIZE.toString(),
      storeIds: storeId,
    }),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items[0] }
    : result;
}

export async function listOpenCarts(
  accessToken: string,
  page: number,
): Promise<HttpApiResult<CartPage>> {
  return searchOpenCarts(
    accessToken,
    new URLSearchParams({
      page: page.toString(),
      pageSize: CART_PAGE_SIZE.toString(),
    }),
  );
}

export async function updateCartItemQuantity(
  accessToken: string,
  cartId: string,
  cartItemId: string,
  quantity: number,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi(
    httpApiUrl,
    buildCartItemPath(cartId, cartItemId),
    { quantity },
    buildHttpApiBearerHeaders(accessToken),
  );
}

function buildCartItemPath(cartId: string, cartItemId: string): string {
  return `${buildCartPath(cartId)}/items/${encodeURIComponent(cartItemId)}`;
}

function buildCartPath(cartId: string): string {
  return `${CARTS_PATH}/${encodeURIComponent(cartId)}`;
}

async function searchOpenCarts(
  accessToken: string,
  query: URLSearchParams,
): Promise<HttpApiResult<CartPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<CartPage>(
    httpApiUrl,
    `${CARTS_PATH}?isCompleted=false&${query.toString()}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}
