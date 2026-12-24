'use server';

import {
  type ShippingOption,
  type ShippingOptionPrice,
} from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readShippingOptionPrices } from '../calculations/readShippingOptionPrices.ts';
import { type ShippingOptionFormState } from '../models/ShippingOptionFormState.ts';
import { updateShippingOption as updateShippingOptionInHttpApi } from '../server/shippingOptionHttpApi.ts';

export async function updateShippingOption(
  previousState: ShippingOptionFormState,
  formData: FormData,
): Promise<ShippingOptionFormState> {
  const prices: ShippingOptionPrice[] | undefined =
    readShippingOptionPrices(formData);

  if (prices === undefined) {
    return {
      failureCode: 'invalid-request',
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  const [firstPrice, ...otherPrices]: ShippingOptionPrice[] = prices;
  const result: HttpApiResult<ShippingOption> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ShippingOption>> =>
      updateShippingOptionInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'shippingProfileId'),
        readFormText(formData, 'shippingOptionId'),
        {
          name: readFormText(formData, 'name'),
          ...(firstPrice === undefined
            ? {}
            : { priceSet: { prices: [firstPrice, ...otherPrices] } }),
          serviceZoneId: readFormText(formData, 'serviceZoneId'),
        },
      ),
  );

  if (!result.isSuccess) {
    return {
      failureCode: result.code,
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  revalidatePath(
    '/admin/stores/[storeId]/shipping-profiles/[shippingProfileId]',
    'page',
  );

  return {
    failureCode: undefined,
    savedCount: previousState.savedCount + 1,
    savedName: result.value.name,
  };
}
