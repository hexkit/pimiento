'use server';

import { readProductAttributes } from '../calculations/readProductAttributes.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';

export async function updateProductAttributes(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  return saveProductUpdate(
    previousState,
    formData,
    readProductAttributes(formData),
  );
}
