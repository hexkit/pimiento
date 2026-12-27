import { type TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxBuyerKindAssumption } from '../models/TaxBuyerKindAssumption.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';

export function evaluateTaxBuyerKind(
  buyerKind: TaxBuyerKind,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const knownBuyerKind: TaxBuyerKind | null | undefined =
    context.order.buyer.kind ??
    context.assumptions.find(
      (assumption: TaxAssumption): assumption is TaxBuyerKindAssumption =>
        assumption.type === UnknownTaxFactType.buyerKind,
    )?.buyerKind;

  return knownBuyerKind === undefined
    ? { isDecided: false, missing: [{ type: UnknownTaxFactType.buyerKind }] }
    : buildDecidedTruth(knownBuyerKind === buyerKind);
}
