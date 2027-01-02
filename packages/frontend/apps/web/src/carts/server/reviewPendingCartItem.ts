import 'server-only';

import { type Cart } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { callWithSessionToken } from '../../sessions/server/callWithSessionToken.ts';
import { findCartCountryQuestion } from '../calculations/findCartCountryQuestion.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { type PendingCartItemReview } from '../models/PendingCartItemReview.ts';
import { findOpenCart } from './cartHttpApi.ts';
import { readPendingCartItemsCookie } from './pendingCartItemsCookie.ts';

/** Answers the first item of the product that waits for an answer of a shopper who is signed in. */
export async function reviewPendingCartItem(
  storeId: string,
  productId: string,
): Promise<PendingCartItemReview | undefined> {
  const item: PendingCartItem | undefined = (
    await readPendingCartItemsCookie()
  ).find(
    (pendingCartItem: PendingCartItem): boolean =>
      pendingCartItem.storeId === storeId &&
      pendingCartItem.productId === productId,
  );

  if (item === undefined) {
    return undefined;
  }

  const result: HttpApiResult<Cart | undefined> = await callWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<Cart | undefined>> =>
      findOpenCart(accessToken, storeId),
  );

  if (!result.isSuccess) {
    return result.code === 'authentication-required'
      ? undefined
      : { item, question: undefined };
  }

  return {
    item,
    question:
      result.value === undefined
        ? undefined
        : findCartCountryQuestion(result.value, item.countryCode, 'none'),
  };
}
