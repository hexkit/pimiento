import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxQuestion } from '../models/TaxQuestion.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';

export function buildTaxQuestion(assumption: TaxAssumption): TaxQuestion {
  return assumption.type === UnknownTaxFactType.buyerKind
    ? { type: assumption.type }
    : {
        lineId: assumption.lineId,
        taxRequirementId: assumption.taxRequirementId,
        type: assumption.type,
      };
}
