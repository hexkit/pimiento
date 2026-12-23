'use server';

import { type ShippingProfile } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ShippingProfileRenameState } from '../models/ShippingProfileRenameState.ts';
import { updateShippingProfile } from '../server/shippingProfileHttpApi.ts';

export async function renameShippingProfile(
  _previousState: ShippingProfileRenameState,
  formData: FormData,
): Promise<ShippingProfileRenameState> {
  const storeId: string = readFormText(formData, 'storeId');
  const shippingProfileId: string = readFormText(formData, 'shippingProfileId');
  const name: string = readFormText(formData, 'name');
  const result: HttpApiResult<ShippingProfile> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ShippingProfile>> =>
      updateShippingProfile(accessToken, storeId, shippingProfileId, { name }),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code, name, renamedName: undefined };
  }

  revalidatePath('/admin/stores/[storeId]/shipping-profiles', 'page');
  revalidatePath(
    '/admin/stores/[storeId]/shipping-profiles/[shippingProfileId]',
    'page',
  );

  return {
    failureCode: undefined,
    name: result.value.name,
    renamedName: result.value.name,
  };
}
