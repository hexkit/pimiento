import 'server-only';

import { type Cart, type CartShippingMethod } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import {
  addShippingMethod,
  deleteShippingMethod,
  findCart,
} from './checkoutHttpApi.ts';

const SUCCESS: HttpApiResult<undefined> = { isSuccess: true, value: undefined };

/** Stops at the first failure, and what it changed before stays. */
export async function storeDelivery(
  accessToken: string,
  cartId: string,
  shippingOptionIds: readonly string[],
): Promise<HttpApiResult<undefined>> {
  const cartResult: HttpApiResult<Cart> = await findCart(accessToken, cartId);

  if (!cartResult.isSuccess) {
    return cartResult;
  }

  const unusedShippingMethods: CartShippingMethod[] =
    cartResult.value.shippingMethods.filter(
      ({ issues }: CartShippingMethod): boolean =>
        issues.includes('shipping-profile-not-used'),
    );

  for (const { id } of unusedShippingMethods) {
    const result: HttpApiResult<undefined> = await deleteShippingMethod(
      accessToken,
      cartId,
      id,
    );

    if (!result.isSuccess && result.code !== 'cart-shipping-method-not-found') {
      return result;
    }
  }

  for (const shippingOptionId of shippingOptionIds) {
    const result: HttpApiResult<undefined> = await addShippingMethod(
      accessToken,
      cartId,
      shippingOptionId,
    );

    if (!result.isSuccess) {
      return result;
    }
  }

  return SUCCESS;
}
