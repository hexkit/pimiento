'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { CART_PATH } from '../../carts/data/cartPath.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildCheckoutHref } from '../calculations/buildCheckoutHref.ts';
import { findAddressGap } from '../calculations/findAddressGap.ts';
import { readAddressDraft } from '../calculations/readAddressDraft.ts';
import { type AddressDraft } from '../models/AddressDraft.ts';
import { type AddressGap } from '../models/AddressGap.ts';
import { type CheckoutFormState } from '../models/CheckoutFormState.ts';
import { updateAddresses } from '../server/checkoutHttpApi.ts';

const CHECKED_VALUE: string = 'true';

export async function saveAddresses(
  _previousState: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  const cartId: string = readFormText(formData, 'cartId');
  const checkoutHref: string = buildCheckoutHref(cartId);
  const shippingDraft: AddressDraft = readAddressDraft(formData, 'shipping');
  const billingDraft: AddressDraft | undefined =
    readFormText(formData, 'isBilledToShippingAddress') === CHECKED_VALUE
      ? undefined
      : readAddressDraft(formData, 'billing');
  const gap: AddressGap | undefined =
    findAddressGap('shipping', shippingDraft) ??
    (billingDraft === undefined
      ? undefined
      : findAddressGap('billing', billingDraft));

  if (gap !== undefined) {
    return { failureCode: gap };
  }

  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      updateAddresses(
        accessToken,
        cartId,
        shippingDraft.address,
        billingDraft?.address ?? null,
      ),
    checkoutHref,
  );

  revalidatePath(CART_PATH);
  revalidatePath(checkoutHref);

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  redirect(checkoutHref);
}
