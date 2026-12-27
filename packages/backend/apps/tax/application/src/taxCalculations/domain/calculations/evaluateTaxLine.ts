import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { type AppliedTaxRule } from '../models/AppliedTaxRule.js';
import { type ExactTaxLine } from '../models/ExactTaxLine.js';
import { type ExactTaxPart } from '../models/ExactTaxPart.js';
import { type FollowedTaxRate } from '../models/FollowedTaxRate.js';
import { type NetAmountSolution } from '../models/NetAmountSolution.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxSegment } from '../models/TaxSegment.js';
import { applyTaxRule } from './applyTaxRule.js';
import { buildFollowedTaxRates } from './buildFollowedTaxRates.js';
import { determineTaxRules } from './determineTaxRules.js';
import { holdBracketRates } from './holdBracketRates.js';
import { isTaxIncluded } from './isTaxIncluded.js';
import { solveNetAmount } from './solveNetAmount.js';

function buildSegments(
  appliedTaxRules: readonly AppliedTaxRule[],
  line: TaxLine,
  context: TaxCalculationContext,
): TaxSegment[] {
  return appliedTaxRules.reduce<TaxSegment[]>(
    (current: TaxSegment[], applied: AppliedTaxRule): TaxSegment[] => {
      const followedTaxRates: FollowedTaxRate[] =
        applied.taxRule.treatment.type === TaxTreatmentType.followItems
          ? buildFollowedTaxRates(applied.tax, line, context, evaluateTaxLine)
          : [];

      return current.flatMap((segment: TaxSegment): TaxSegment[] =>
        applyTaxRule(applied, segment, followedTaxRates, line, context),
      );
    },
    [{ partsByTaxId: new Map(), range: { from: null, to: null } }],
  );
}

/**
 * The net amount of a line, and its taxes there. When a rate jumps over the
 * amount, the rate after the jump is held and the line is solved again, until
 * the net amount fits the thresholds of every other tax.
 */
function solveLine(
  appliedTaxRules: readonly AppliedTaxRule[],
  line: TaxLine,
  context: TaxCalculationContext,
): NetAmountSolution {
  const segments: TaxSegment[] = buildSegments(appliedTaxRules, line, context);
  const solution: NetAmountSolution = solveNetAmount(
    line.amount,
    segments,
    appliedTaxRules
      .filter(({ tax }: AppliedTaxRule): boolean => isTaxIncluded(tax, line))
      .map(({ tax }: AppliedTaxRule): string => tax.id),
  );
  const segmentBeforeJump: TaxSegment | undefined =
    segments[segments.indexOf(solution.segment) - 1];

  if (solution.isExact || segmentBeforeJump === undefined) {
    return solution;
  }

  const heldTaxRules: AppliedTaxRule[] = holdBracketRates(
    appliedTaxRules,
    segmentBeforeJump,
    solution.segment,
  );
  const isAnyHeld: boolean = heldTaxRules.some(
    (held: AppliedTaxRule, index: number): boolean =>
      held !== appliedTaxRules[index],
  );

  return isAnyHeld
    ? { ...solveLine(heldTaxRules, line, context), isExact: false }
    : solution;
}

/** The exact taxes of a line. It throws what it needs to know and does not. */
export function evaluateTaxLine(
  line: TaxLine,
  context: TaxCalculationContext,
): ExactTaxLine {
  const appliedTaxRules: AppliedTaxRule[] = determineTaxRules(line, context);
  const { isExact, netAmount, segment }: NetAmountSolution = solveLine(
    appliedTaxRules,
    line,
    context,
  );

  return {
    hasExactNetAmount: isExact,
    line,
    netAmount,
    parts: appliedTaxRules.flatMap((applied: AppliedTaxRule): ExactTaxPart[] =>
      (segment.partsByTaxId.get(applied.tax.id) ?? []).map(
        (part: TaxPart): ExactTaxPart => ({
          ...applied,
          ...part,
          isIncluded: isTaxIncluded(applied.tax, line),
        }),
      ),
    ),
  };
}
