'use server';

import { type ShippingProfile } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ShippingProfileCreationState } from '../models/ShippingProfileCreationState.ts';
import { createShippingProfile as createShippingProfileInHttpApi } from '../server/shippingProfileHttpApi.ts';

export async function createShippingProfile(
  _previousState: ShippingProfileCreationState,
  formData: FormData,
): Promise<ShippingProfileCreationState> {
  const storeId: string = readFormText(formData, 'storeId');
  const name: string = readFormText(formData, 'name');
  const result: HttpApiResult<ShippingProfile> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ShippingProfile>> =>
      createShippingProfileInHttpApi(accessToken, storeId, { name }),
  );

  if (!result.isSuccess) {
    return { createdName: undefined, failureCode: result.code, name };
  }

  revalidatePath('/admin/stores/[storeId]/shipping-profiles', 'page');

  return { createdName: result.value.name, failureCode: undefined, name: '' };
}
