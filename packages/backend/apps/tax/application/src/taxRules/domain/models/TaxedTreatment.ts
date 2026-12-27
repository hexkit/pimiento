import { type TaxFormula } from './TaxFormula.js';
import { type TaxTreatmentType } from './TaxTreatmentType.js';

export interface TaxedTreatment {
  formula: TaxFormula;
  type: TaxTreatmentType.taxed;
}
