import {
  type ProductCreation,
  type ProductStatus,
} from '@pimiento/backend-http';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readProductStatus } from './readProductStatus.ts';

export function readProductCreation(formData: FormData): ProductCreation {
  const handle: string | null = readNullableFormText(formData, 'handle');
  const status: ProductStatus | undefined = readProductStatus(
    formData.get('status'),
  );

  return {
    ...(handle === null ? {} : { handle }),
    ...(status === undefined ? {} : { status }),
    title: readFormText(formData, 'title'),
  };
}
