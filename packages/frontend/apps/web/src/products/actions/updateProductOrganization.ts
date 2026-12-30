'use server';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { saveProductUpdate } from '../server/saveProductUpdate.ts';

export async function updateProductOrganization(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  return saveProductUpdate(previousState, formData, {
    shippingProfileId: readNullableFormText(formData, 'shippingProfileId'),
    typeId: readNullableFormText(formData, 'typeId'),
  });
}
