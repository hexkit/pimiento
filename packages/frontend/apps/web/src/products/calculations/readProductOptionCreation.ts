import { type ProductOptionCreation } from '@pimiento/backend-http';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';

export function readProductOptionCreation(
  formData: FormData,
  titleName: string,
  valuesName: string,
): ProductOptionCreation | undefined {
  const [firstValue, ...otherValues]: string[] = readFormTexts(
    formData,
    valuesName,
  );

  return firstValue === undefined
    ? undefined
    : {
        title: readFormText(formData, titleName),
        values: [firstValue, ...otherValues],
      };
}
