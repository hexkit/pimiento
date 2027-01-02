'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { CART_PATH } from '../data/cartPath.ts';
import { type CartItemChangeState } from '../models/CartItemChangeState.ts';
import { updateCartItemQuantity } from '../server/cartHttpApi.ts';

export async function updateCartItem(
  _previousState: CartItemChangeState,
  formData: FormData,
): Promise<CartItemChangeState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      updateCartItemQuantity(
        accessToken,
        readFormText(formData, 'cartId'),
        readFormText(formData, 'cartItemId'),
        Number(readFormText(formData, 'quantity')),
      ),
    CART_PATH,
  );

  revalidatePath(CART_PATH);

  return { failureCode: result.isSuccess ? undefined : result.code };
}
