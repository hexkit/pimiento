import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type AppliedTax } from './AppliedTax.js';
import { type TaxAssumption } from './TaxAssumption.js';
import { type TaxNotice } from './TaxNotice.js';

export interface TaxOption {
  assumptions: readonly TaxAssumption[];
  grossAmount: Decimal;
  netAmount: Decimal;
  notices: readonly TaxNotice[];
  taxes: readonly AppliedTax[];
  withheldAmount: Decimal;
}
