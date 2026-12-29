import { type TaxTreatment } from '@pimiento/backend-http';

import { type TaxTreatmentKind } from '../models/TaxTreatmentKind.ts';

export function getTaxTreatmentKind(treatment: TaxTreatment): TaxTreatmentKind {
  if (treatment.type !== 'taxed') {
    return treatment.type;
  }

  return treatment.formula.type === 'percentage' &&
    treatment.formula.rate.type === 'brackets'
    ? 'brackets'
    : treatment.formula.type;
}
