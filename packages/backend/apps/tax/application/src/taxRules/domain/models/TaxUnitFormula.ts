import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxFormulaType } from './TaxFormulaType.js';

export interface TaxUnitFormula {
  amount: Decimal;
  currencyCode: string;
  type: TaxFormulaType.unit;
  unitsAttributeKey: string | null;
}
