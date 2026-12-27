import { type TaxTreatmentType } from './TaxTreatmentType.js';
import { type UntaxedCategory } from './UntaxedCategory.js';

export interface UntaxedTreatment {
  category: UntaxedCategory;
  reason: string | null;
  reasonCode: string | null;
  type: TaxTreatmentType.untaxed;
}
