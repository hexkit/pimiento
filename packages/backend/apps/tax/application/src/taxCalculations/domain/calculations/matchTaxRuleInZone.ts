import { areAllTrue } from '../../../truths/domain/calculations/areAllTrue.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type AppliedTaxRule } from '../models/AppliedTaxRule.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { evaluateTaxZone } from './evaluateTaxZone.js';
import { matchTaxRule } from './matchTaxRule.js';

/** Whether a tax rule decides its tax for a line in the tax zone of the tax. */
export function matchTaxRuleInZone(
  { tax, taxRule }: AppliedTaxRule,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const isInTaxZone: Truth<UnknownTaxFact> = evaluateTaxZone(
    tax.taxZoneId,
    tax.place,
    line,
    context,
  );

  return isInTaxZone.isDecided && !isInTaxZone.holds
    ? isInTaxZone
    : areAllTrue([isInTaxZone, matchTaxRule(taxRule, line, context)]);
}
