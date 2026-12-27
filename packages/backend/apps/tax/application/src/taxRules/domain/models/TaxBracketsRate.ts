import { type TaxBracket } from './TaxBracket.js';
import { type TaxBracketMode } from './TaxBracketMode.js';
import { type TaxRateType } from './TaxRateType.js';

export interface TaxBracketsRate {
  brackets: readonly TaxBracket[];
  currencyCode: string;
  mode: TaxBracketMode;
  type: TaxRateType.brackets;
}
