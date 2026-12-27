import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxSubtotal } from './TaxSubtotal.js';

export interface TaxTotals {
  grossAmount: Decimal;
  netAmount: Decimal;
  payableAmount: Decimal;
  subtotals: readonly TaxSubtotal[];
  withheldAmount: Decimal;
}
