import { TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxQuestion } from '../models/TaxQuestion.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';

export function buildTaxAssumptions(question: TaxQuestion): TaxAssumption[] {
  return question.type === UnknownTaxFactType.buyerKind
    ? [TaxBuyerKind.consumer, TaxBuyerKind.business].map(
        (buyerKind: TaxBuyerKind): TaxAssumption => ({
          buyerKind,
          type: question.type,
        }),
      )
    : [true, false].map((isMet: boolean): TaxAssumption => ({
        ...question,
        isMet,
      }));
}
