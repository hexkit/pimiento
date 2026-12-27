import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxFormulaType } from './TaxFormulaType.js';
import { type TaxRate } from './TaxRate.js';

export interface TaxPercentageFormula {
  baseMultiplier: Decimal | null;
  deductionAttributeKey: string | null;
  rate: TaxRate;
  rateIncludesItself: boolean;
  type: TaxFormulaType.percentage;
}
