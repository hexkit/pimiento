import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxEffect } from '../../../taxes/domain/models/TaxEffect.js';
import { type AppliedTaxTreatment } from './AppliedTaxTreatment.js';

export interface AppliedTax {
  amount: Decimal;
  effect: TaxEffect;
  isIncluded: boolean;
  taxableAmount: Decimal;
  taxId: string;
  taxName: string;
  taxRuleId: string;
  treatment: AppliedTaxTreatment;
}
