import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { isStorableText } from '../../../fields/domain/calculations/isStorableText.js';
import { TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { TaxFormulaType } from '../models/TaxFormulaType.js';
import { type TaxTreatment } from '../models/TaxTreatment.js';
import { TaxTreatmentType } from '../models/TaxTreatmentType.js';
import { isValidTaxFormula } from './isValidTaxFormula.js';

export function isValidTaxTreatment(
  treatment: TaxTreatment,
  scope: TaxScope,
): boolean {
  switch (treatment.type) {
    case TaxTreatmentType.followItems:
      return scope === TaxScope.line;
    case TaxTreatmentType.taxed:
      return (
        (treatment.formula.type === TaxFormulaType.orderFee) ===
          (scope === TaxScope.order) && isValidTaxFormula(treatment.formula)
      );
    case TaxTreatmentType.untaxed:
      return (
        isNullOr(treatment.reasonCode, isStorableText) &&
        isNullOr(treatment.reason, isStorableText)
      );
  }
}
