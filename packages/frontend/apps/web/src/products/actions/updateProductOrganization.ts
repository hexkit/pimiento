'use server';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';

export async function updateProductOrganization(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  return saveProductUpdate(previousState, formData, {
    categoryIds: readFormTexts(formData, 'categoryIds'),
    shippingProfileId: readNullableFormText(formData, 'shippingProfileId'),
    tagIds: readFormTexts(formData, 'tagIds'),
    typeId: readNullableFormText(formData, 'typeId'),
  });
}
