import { type TaxBracket, type TaxDecimal } from '@pimiento/backend-http';

import { parsePriceAmount } from '../../prices/calculations/parsePriceAmount.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { parsePercentage } from './parsePercentage.ts';

export function readTaxBracket(
  formData: FormData,
  bracketPath: string,
): TaxBracket | undefined {
  const from: TaxDecimal | undefined = parsePriceAmount(
    readFormText(formData, `${bracketPath}.from`),
  );
  const rate: TaxDecimal | undefined = parsePercentage(
    readFormText(formData, `${bracketPath}.rate`),
  );

  return from === undefined || rate === undefined ? undefined : { from, rate };
}
