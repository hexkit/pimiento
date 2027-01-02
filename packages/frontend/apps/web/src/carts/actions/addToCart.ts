'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { callWithSessionToken } from '../../sessions/server/callWithSessionToken.ts';
import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';
import { buildPendingCartItem } from '../calculations/buildPendingCartItem.ts';
import { canItemBeInCart } from '../calculations/canItemBeInCart.ts';
import { keepPendingCartItem } from '../calculations/keepPendingCartItem.ts';
import { readCartCountryAgreement } from '../calculations/readCartCountryAgreement.ts';
import { readCartItemChoice } from '../calculations/readCartItemChoice.ts';
import { CART_PATH } from '../data/cartPath.ts';
import { type AddToCartAnswer } from '../models/AddToCartAnswer.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import { MAXIMUM_PENDING_CART_ITEMS } from '../models/cartLimits.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { addItemToCart } from '../server/addItemToCart.ts';
import { forgetPendingCartItemsOfVariant } from '../server/forgetPendingCartItemsOfVariant.ts';
import {
  readPendingCartItemsCookie,
  writePendingCartItemsCookie,
} from '../server/pendingCartItemsCookie.ts';

export async function addToCart(formData: FormData): Promise<AddToCartAnswer> {
  const choice: CartItemChoice | undefined = readCartItemChoice(formData);

  if (choice === undefined) {
    return { failureCode: 'invalid-request', status: 'failed' };
  }

  const result: HttpApiResult<CartAdditionOutcome> = await callWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<CartAdditionOutcome>> =>
      addItemToCart(accessToken, {
        agreement: readCartCountryAgreement(formData),
        choice,
        claim: claimNothing,
      }),
  );

  if (!result.isSuccess && result.code === 'authentication-required') {
    return keepUntilSignIn(choice);
  }

  revalidatePath(CART_PATH);

  if (!result.isSuccess) {
    return { failureCode: result.code, status: 'failed' };
  }

  if (canItemBeInCart(result.value)) {
    await forgetPendingCartItemsOfVariant(choice.productVariantId);
  }

  return result.value;
}

async function claimNothing(): Promise<HttpApiResult<boolean>> {
  return { isSuccess: true, value: true };
}

async function keepUntilSignIn(
  choice: CartItemChoice,
): Promise<AddToCartAnswer> {
  const items: PendingCartItem[] = keepPendingCartItem(
    await readPendingCartItemsCookie(),
    buildPendingCartItem(choice),
  );

  if (items.length > MAXIMUM_PENDING_CART_ITEMS) {
    return { failureCode: 'too-many-waiting-items', status: 'failed' };
  }

  await writePendingCartItemsCookie(items);
  await deleteEndedSessionCookie();

  return { status: 'signed-out' };
}
