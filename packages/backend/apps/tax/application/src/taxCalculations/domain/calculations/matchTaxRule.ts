import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { type TaxRuleMatch } from '../../../taxRules/domain/models/TaxRuleMatch.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { areAllTrue } from '../../../truths/domain/calculations/areAllTrue.js';
import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { evaluateTaxConditions } from './evaluateTaxConditions.js';
import { evaluateTaxRequirement } from './evaluateTaxRequirement.js';

export function matchTaxRule(
  taxRule: TaxRule,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const { conditions, taxClassIds, taxRequirementIds }: TaxRuleMatch =
    taxRule.match;
  const hasTaxClass: boolean =
    taxClassIds.length === 0 ||
    (line.taxClassId !== null && taxClassIds.includes(line.taxClassId));
  const canFollowItems: boolean =
    taxRule.treatment.type !== TaxTreatmentType.followItems ||
    line.followedItems.length > 0;

  if (!hasTaxClass || !canFollowItems) {
    return buildDecidedTruth(false);
  }

  return areAllTrue([
    evaluateTaxConditions(conditions, line, context),
    ...taxRequirementIds.map(
      (taxRequirementId: string): Truth<UnknownTaxFact> =>
        evaluateTaxRequirement(taxRequirementId, line, context),
    ),
  ]);
}
