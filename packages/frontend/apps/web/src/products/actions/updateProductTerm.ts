'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { readProductTermKind } from '../calculations/readProductTermKind.ts';
import { productTermPagePaths } from '../data/productTermPagePaths.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import {
  type ProductTerm,
  type ProductTermKind,
} from '../models/ProductTerm.ts';
import { updateProductTerm as updateProductTermInHttpApi } from '../server/productTermHttpApi.ts';

export async function updateProductTerm(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const kind: ProductTermKind = readProductTermKind(formData);
  const result: HttpApiResult<ProductTerm> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductTerm>> =>
      updateProductTermInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        kind,
        readFormText(formData, 'productTermId'),
        { value: readFormText(formData, 'value') },
      ),
  );

  if (result.isSuccess) {
    revalidatePath(productTermPagePaths[kind], 'page');
  }

  return buildProductFormState(
    previousState,
    result,
    ({ value }: ProductTerm): string => value,
  );
}
