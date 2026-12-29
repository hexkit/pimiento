'use server';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxItemKind } from '../calculations/readTaxItemKind.ts';
import { revalidateTaxPages } from '../server/revalidateTaxPages.ts';
import { deleteTaxItem as deleteTaxItemInHttpApi } from '../server/taxItemHttpApi.ts';

export async function deleteTaxItem(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteTaxItemInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readTaxItemKind(formData),
        readFormText(formData, 'id'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidateTaxPages();

  return { failureCode: undefined };
}
