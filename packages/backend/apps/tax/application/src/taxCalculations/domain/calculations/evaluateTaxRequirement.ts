import { type TaxRequirement } from '../../../taxRequirements/domain/models/TaxRequirement.js';
import { TaxRequirementScope } from '../../../taxRequirements/domain/models/TaxRequirementScope.js';
import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type TaxRequirementAnswer } from '../models/TaxRequirementAnswer.js';
import { type TaxRequirementAssumption } from '../models/TaxRequirementAssumption.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';

export function evaluateTaxRequirement(
  taxRequirementId: string,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const isMetByLine: boolean = context.schedule.taxRequirements.some(
    ({ id, scope }: TaxRequirement): boolean =>
      id === taxRequirementId && scope === TaxRequirementScope.line,
  );
  const lineId: string | null = isMetByLine ? line.id : null;
  const answer: TaxRequirementAnswer | undefined =
    context.order.requirementAnswers.find(
      ({
        lineIds,
        taxRequirementId: answeredId,
      }: TaxRequirementAnswer): boolean =>
        answeredId === taxRequirementId &&
        (lineIds.length === 0 || lineIds.includes(line.id)),
    );
  const isMet: boolean | undefined =
    answer?.isMet ??
    context.assumptions.find(
      (assumption: TaxAssumption): assumption is TaxRequirementAssumption =>
        assumption.type === UnknownTaxFactType.requirement &&
        assumption.taxRequirementId === taxRequirementId &&
        assumption.lineId === lineId,
    )?.isMet;

  return isMet === undefined
    ? {
        isDecided: false,
        missing: [
          { lineId, taxRequirementId, type: UnknownTaxFactType.requirement },
        ],
      }
    : buildDecidedTruth(isMet);
}
