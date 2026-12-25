'use server';

import { readProductDetails } from '../calculations/readProductDetails.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';

export async function updateProductDetails(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  return saveProductUpdate(
    previousState,
    formData,
    readProductDetails(formData),
  );
}
