'use server';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';

export async function updateProductImages(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  return saveProductUpdate(previousState, formData, {
    imageUrls: readFormTexts(formData, 'imageUrls'),
  });
}
