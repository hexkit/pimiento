import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type TaxRelation } from '../../../taxes/domain/models/TaxRelation.js';
import { TaxRelationKind } from '../../../taxes/domain/models/TaxRelationKind.js';
import { TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { isAnyTrue } from '../../../truths/domain/calculations/isAnyTrue.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type AppliedTaxRule } from '../models/AppliedTaxRule.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { evaluateFollowedItems } from './evaluateFollowedItems.js';
import { evaluateTaxConditions } from './evaluateTaxConditions.js';
import { matchTaxRule } from './matchTaxRule.js';
import { matchTaxRuleInZone } from './matchTaxRuleInZone.js';
import { requireDecided } from './requireDecided.js';

/**
 * Whether a tax rule that matches a line leaves it with the tax. Following
 * items that the tax does not reach is the same as not having the tax, unless
 * the tax replaces others.
 */
function canTaxLine(
  { tax, taxRule }: AppliedTaxRule,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  return taxRule.treatment.type === TaxTreatmentType.followItems &&
    !tax.relations.some(
      ({ kind }: TaxRelation): boolean => kind === TaxRelationKind.replaces,
    )
    ? evaluateFollowedItems(tax, line, context)
    : buildDecidedTruth(true);
}

/** Whether a tax rule decides the line without the tax in any tax zone. */
function isUntaxedInAnyZone(
  applied: AppliedTaxRule,
  line: TaxLine,
  context: TaxCalculationContext,
): boolean {
  const canTax: Truth<UnknownTaxFact> = canTaxLine(applied, line, context);

  if (!canTax.isDecided || canTax.holds) {
    return false;
  }

  const match: Truth<UnknownTaxFact> = matchTaxRule(
    applied.taxRule,
    line,
    context,
  );

  return match.isDecided && match.holds;
}

/** While both are undecided, settling either one can make the other irrelevant. */
function addMissing(
  truth: Truth<UnknownTaxFact>,
  other: Truth<UnknownTaxFact>,
): Truth<UnknownTaxFact> {
  return truth.isDecided || other.isDecided
    ? truth
    : { isDecided: false, missing: [...truth.missing, ...other.missing] };
}

/**
 * The first tax rule that matches, if it can tax the line. While it is unknown
 * whether the tax is replaced, that is missing too, because it can make the tax
 * rule irrelevant.
 */
function findTaxRule(
  tax: Tax,
  replacement: Truth<UnknownTaxFact>,
  line: TaxLine,
  context: TaxCalculationContext,
): TaxRule | undefined {
  for (const taxRule of context.schedule.taxRules) {
    if (taxRule.taxId !== tax.id) {
      continue;
    }

    if (isUntaxedInAnyZone({ tax, taxRule }, line, context)) {
      return undefined;
    }

    const match: Truth<UnknownTaxFact> = matchTaxRuleInZone(
      { tax, taxRule },
      line,
      context,
    );

    if (requireDecided(addMissing(match, replacement))) {
      return taxRule;
    }
  }

  return undefined;
}

function isReplaced(
  tax: Tax,
  keptTaxRules: readonly AppliedTaxRule[],
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  return isAnyTrue(
    keptTaxRules
      .flatMap((kept: AppliedTaxRule): readonly TaxRelation[] =>
        kept.tax.relations.filter(
          ({ kind, relatedTaxId }: TaxRelation): boolean =>
            kind === TaxRelationKind.replaces && relatedTaxId === tax.id,
        ),
      )
      .map(({ conditions }: TaxRelation): Truth<UnknownTaxFact> =>
        evaluateTaxConditions(conditions, line, context),
      ),
  );
}

/**
 * The taxes of a line with the tax rule that decides each one. A tax comes
 * after the ones it has a relation to, so the taxes that can replace it are
 * decided first. A tax that is replaced replaces no other, and nothing about it
 * is asked.
 */
export function determineTaxRules(
  line: TaxLine,
  context: TaxCalculationContext,
): AppliedTaxRule[] {
  return context.schedule.taxes
    .filter(({ scope }: Tax): boolean => scope === TaxScope.line)
    .reduceRight<AppliedTaxRule[]>(
      (kept: AppliedTaxRule[], tax: Tax): AppliedTaxRule[] => {
        const replacement: Truth<UnknownTaxFact> = isReplaced(
          tax,
          kept,
          line,
          context,
        );

        if (replacement.isDecided && replacement.holds) {
          return kept;
        }

        const taxRule: TaxRule | undefined = findTaxRule(
          tax,
          replacement,
          line,
          context,
        );

        return taxRule === undefined ||
          requireDecided(
            addMissing(
              replacement,
              canTaxLine({ tax, taxRule }, line, context),
            ),
          )
          ? kept
          : [{ tax, taxRule }, ...kept];
      },
      [],
    );
}
