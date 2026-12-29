import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ProductCategoryFields } from '../models/ProductCategoryFields.ts';
import { readNonNegativeNumber } from './readNonNegativeNumber.ts';

export function readProductCategoryFields(
  formData: FormData,
): ProductCategoryFields | undefined {
  const handle: string | null = readNullableFormText(formData, 'handle');
  const rank: number | null | undefined = readNonNegativeNumber(
    formData,
    'rank',
  );

  if (rank === undefined) {
    return undefined;
  }

  return {
    description: readFormText(formData, 'description').trim(),
    ...(handle === null ? {} : { handle }),
    isActive: formData.has('isActive'),
    isInternal: formData.has('isInternal'),
    name: readFormText(formData, 'name'),
    parentCategoryId: readNullableFormText(formData, 'parentCategoryId'),
    ...(rank === null ? {} : { rank }),
    taxClassId: readNullableFormText(formData, 'taxClassId'),
  };
}
