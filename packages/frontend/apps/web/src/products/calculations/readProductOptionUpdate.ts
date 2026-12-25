import {
  type ProductOptionUpdate,
  type ProductOptionValueUpdate,
} from '@pimiento/backend-http';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';

export function readProductOptionUpdate(
  formData: FormData,
): ProductOptionUpdate | undefined {
  const valueIds: string[] = readFormTexts(formData, 'valueIds');
  const [firstValue, ...otherValues]: ProductOptionValueUpdate[] =
    readFormTexts(formData, 'values').map(
      (value: string, index: number): ProductOptionValueUpdate => {
        const id: string = valueIds[index] ?? '';

        return id === '' ? { value } : { id, value };
      },
    );

  return firstValue === undefined
    ? undefined
    : {
        title: readFormText(formData, 'title'),
        values: [firstValue, ...otherValues],
      };
}
