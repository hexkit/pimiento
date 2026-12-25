'use server';

import { type ProductOptionSelectionCreation } from '@pimiento/backend-http';

import { readProductOptionSelections } from '../calculations/readProductOptionSelections.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';

export async function updateProductOptions(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const options: ProductOptionSelectionCreation[] | undefined =
    readProductOptionSelections(formData);

  return saveProductUpdate(
    previousState,
    formData,
    options === undefined ? undefined : { options },
  );
}
