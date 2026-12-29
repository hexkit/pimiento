import {
  type TaxDecimal,
  type TaxNumberRangeCreation,
} from '@pimiento/backend-http';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { parsePriceAmount } from '../../prices/calculations/parsePriceAmount.ts';

export function readTaxNumberRange(
  formData: FormData,
  path: string,
): TaxNumberRangeCreation | undefined {
  const [from, to]: (TaxDecimal | null | undefined)[] = ['from', 'to'].map(
    (end: string): TaxDecimal | null | undefined => {
      const text: string | null = readNullableFormText(
        formData,
        `${path}.${end}`,
      );

      return text === null ? null : parsePriceAmount(text);
    },
  );

  return from === undefined ||
    to === undefined ||
    (from === null && to === null)
    ? undefined
    : { from, to };
}
