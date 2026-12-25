import { type ProductUpdate } from '@pimiento/backend-http';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readProductCreation } from './readProductCreation.ts';

export function readProductDetails(formData: FormData): ProductUpdate {
  return {
    ...readProductCreation(formData),
    description: readNullableFormText(formData, 'description'),
    subtitle: readNullableFormText(formData, 'subtitle'),
    thumbnail: readNullableFormText(formData, 'thumbnail'),
  };
}
