import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxAttributes } from './TaxAttributes.js';
import { type TaxItemSupply } from './TaxItemSupply.js';

export interface TaxableItem {
  amount: Decimal;
  amountIncludesTax: boolean;
  attributes: TaxAttributes;
  id: string;
  quantity: Decimal;
  supply: TaxItemSupply;
  taxClassId: string | null;
}
