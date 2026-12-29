'use server';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { revalidateTaxPages } from '../server/revalidateTaxPages.ts';
import { deleteTaxRule as deleteTaxRuleInHttpApi } from '../server/taxRuleHttpApi.ts';

export async function deleteTaxRule(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteTaxRuleInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'taxId'),
        readFormText(formData, 'taxRuleId'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidateTaxPages();

  return { failureCode: undefined };
}
