'use server';

import { readFormText } from '../../users/calculations/readFormText.ts';
import { readProductRelationKind } from '../calculations/readProductRelationKind.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';

export async function removeProductRelation(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const ids: [string] = [readFormText(formData, 'relationId')];

  return saveProductUpdate(
    previousState,
    formData,
    readProductRelationKind(formData) === 'category'
      ? { categoryIdsToRemove: ids }
      : { tagIdsToRemove: ids },
  );
}
