'use server';

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readProductTermKind } from '../calculations/readProductTermKind.ts';
import { productTermPagePaths } from '../data/productTermPagePaths.ts';
import { type ProductTermKind } from '../models/ProductTerm.ts';
import { deleteProductTerm as deleteProductTermInHttpApi } from '../server/productTermHttpApi.ts';

export async function deleteProductTerm(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const kind: ProductTermKind = readProductTermKind(formData);
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteProductTermInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        kind,
        readFormText(formData, 'productTermId'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath(productTermPagePaths[kind], 'page');

  return { failureCode: undefined };
}
