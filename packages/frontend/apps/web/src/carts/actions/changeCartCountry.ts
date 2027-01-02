'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { CART_PATH } from '../data/cartPath.ts';
import { type CartCountryChangeState } from '../models/CartCountryChangeState.ts';
import { changeCartCountry as changeCartCountryInHttpApi } from '../server/cartHttpApi.ts';

const CHECKED_VALUE: string = 'true';

export async function changeCartCountry(
  _previousState: CartCountryChangeState,
  formData: FormData,
): Promise<CartCountryChangeState> {
  const hasShippingAddress: boolean =
    readFormText(formData, 'hasShippingAddress') === CHECKED_VALUE;

  if (
    hasShippingAddress &&
    readFormText(formData, 'isAddressRemovalConfirmed') !== CHECKED_VALUE
  ) {
    return { failureCode: 'address-removal-not-confirmed' };
  }

  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      changeCartCountryInHttpApi(
        accessToken,
        readFormText(formData, 'cartId'),
        readFormText(formData, 'countryCode'),
        hasShippingAddress,
      ),
    CART_PATH,
  );

  revalidatePath(CART_PATH);

  return { failureCode: result.isSuccess ? undefined : result.code };
}
