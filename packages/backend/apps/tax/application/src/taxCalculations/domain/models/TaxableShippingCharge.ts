import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxAttributes } from './TaxAttributes.js';

export interface TaxableShippingCharge {
  amount: Decimal;
  amountIncludesTax: boolean;
  attributes: TaxAttributes;
  id: string;
  taxClassId: string | null;
}
