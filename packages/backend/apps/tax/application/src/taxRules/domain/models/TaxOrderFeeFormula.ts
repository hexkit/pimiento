import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxFormulaType } from './TaxFormulaType.js';

export interface TaxOrderFeeFormula {
  amount: Decimal;
  currencyCode: string;
  type: TaxFormulaType.orderFee;
}
