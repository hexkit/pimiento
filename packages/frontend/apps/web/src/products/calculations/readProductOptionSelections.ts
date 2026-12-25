import {
  type ExistingProductOptionSelection,
  type ProductOptionSelectionCreation,
} from '@pimiento/backend-http';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductOptionFieldName } from './buildProductOptionFieldName.ts';
import { readProductOptionCreation } from './readProductOptionCreation.ts';

function readExistingSelection(
  formData: FormData,
  optionKey: string,
): ExistingProductOptionSelection | undefined {
  const [firstValueId, ...otherValueIds]: string[] = readFormTexts(
    formData,
    buildProductOptionFieldName(optionKey, 'valueIds'),
  );

  return firstValueId === undefined
    ? undefined
    : {
        optionId: readFormText(
          formData,
          buildProductOptionFieldName(optionKey, 'optionId'),
        ),
        valueIds: [firstValueId, ...otherValueIds],
      };
}

export function readProductOptionSelections(
  formData: FormData,
): ProductOptionSelectionCreation[] | undefined {
  const optionKeys: string[] = readFormTexts(formData, 'optionKeys');
  const selections: ProductOptionSelectionCreation[] = optionKeys.flatMap(
    (optionKey: string): ProductOptionSelectionCreation[] => {
      const selection: ProductOptionSelectionCreation | undefined =
        formData.has(buildProductOptionFieldName(optionKey, 'optionId'))
          ? readExistingSelection(formData, optionKey)
          : readProductOptionCreation(
              formData,
              buildProductOptionFieldName(optionKey, 'title'),
              buildProductOptionFieldName(optionKey, 'values'),
            );

      return selection === undefined ? [] : [selection];
    },
  );

  return selections.length === optionKeys.length ? selections : undefined;
}
