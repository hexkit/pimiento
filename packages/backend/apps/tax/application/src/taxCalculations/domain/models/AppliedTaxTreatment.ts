import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type UntaxedTreatment } from '../../../taxRules/domain/models/UntaxedTreatment.js';
import { type AppliedTaxTreatmentType } from './AppliedTaxTreatmentType.js';

interface AppliedFixedTreatment {
  type: AppliedTaxTreatmentType.fixed;
}

interface AppliedRateTreatment {
  rate: Decimal;
  type: AppliedTaxTreatmentType.rate;
}

interface AppliedUntaxedTreatment {
  type: AppliedTaxTreatmentType.untaxed;
  untaxed: UntaxedTreatment;
}

export type AppliedTaxTreatment =
  | AppliedFixedTreatment
  | AppliedRateTreatment
  | AppliedUntaxedTreatment;
