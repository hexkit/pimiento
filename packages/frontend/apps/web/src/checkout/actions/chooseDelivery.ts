'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildCheckoutHref } from '../calculations/buildCheckoutHref.ts';
import { buildShippingOptionFieldName } from '../calculations/buildShippingOptionFieldName.ts';
import { type CheckoutFormState } from '../models/CheckoutFormState.ts';
import { storeDelivery } from '../server/storeDelivery.ts';

export async function chooseDelivery(
  _previousState: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  const cartId: string = readFormText(formData, 'cartId');
  const checkoutHref: string = buildCheckoutHref(cartId);
  const shippingOptionIds: string[] = readFormTexts(
    formData,
    'shippingProfileId',
  ).map((shippingProfileId: string): string =>
    readFormText(formData, buildShippingOptionFieldName(shippingProfileId)),
  );

  if (shippingOptionIds.includes('')) {
    return { failureCode: 'shipping-option-missing' };
  }

  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      storeDelivery(accessToken, cartId, shippingOptionIds),
    checkoutHref,
  );

  revalidatePath(checkoutHref);

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  redirect(checkoutHref);
}
