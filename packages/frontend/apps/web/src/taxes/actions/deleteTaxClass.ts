'use server';

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { deleteTaxClass as deleteTaxClassInHttpApi } from '../server/taxClassHttpApi.ts';

export async function deleteTaxClass(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const storeId: string = readFormText(formData, 'storeId');
  const taxClassId: string = readFormText(formData, 'taxClassId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteTaxClassInHttpApi(accessToken, storeId, taxClassId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/taxes/classes', 'page');

  return { failureCode: undefined };
}
