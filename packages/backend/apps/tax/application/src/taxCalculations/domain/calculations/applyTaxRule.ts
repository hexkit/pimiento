import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type TaxRelation } from '../../../taxes/domain/models/TaxRelation.js';
import { TaxRelationKind } from '../../../taxes/domain/models/TaxRelationKind.js';
import { type TaxFormula } from '../../../taxRules/domain/models/TaxFormula.js';
import { TaxFormulaType } from '../../../taxRules/domain/models/TaxFormulaType.js';
import { type TaxTreatment } from '../../../taxRules/domain/models/TaxTreatment.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { NET_AMOUNT_FUNCTION } from '../data/netAmountFunction.js';
import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { type AppliedTaxRule } from '../models/AppliedTaxRule.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type FollowedTaxRate } from '../models/FollowedTaxRate.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxPartsSegment } from '../models/TaxPartsSegment.js';
import { type TaxSegment } from '../models/TaxSegment.js';
import { assertOrderCurrency } from './assertOrderCurrency.js';
import { buildConstantFunction } from './buildConstantFunction.js';
import { buildFollowedSegments } from './buildFollowedSegments.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { buildPercentageSegments } from './buildPercentageSegments.js';
import { creditTaxParts } from './creditTaxParts.js';
import { findRelatedTaxIds } from './findRelatedTaxIds.js';
import { getLineNumber } from './getLineNumber.js';
import { multiplyFractions } from './multiplyFractions.js';
import { sumLinearFunctions } from './sumLinearFunctions.js';

function getTotal(segment: TaxSegment, taxId: string): LinearFunction {
  return sumLinearFunctions(
    (segment.partsByTaxId.get(taxId) ?? []).map(
      ({ amount }: TaxPart): LinearFunction => amount,
    ),
  );
}

/** A relation to a tax that is not on the line changes nothing. */
function findAppliedTaxIds(
  tax: Tax,
  kind: TaxRelationKind,
  segment: TaxSegment,
  line: TaxLine,
  context: TaxCalculationContext,
): string[] {
  return findRelatedTaxIds(
    tax.relations.filter(
      (relation: TaxRelation): boolean =>
        relation.kind === kind &&
        segment.partsByTaxId.has(relation.relatedTaxId),
    ),
    line,
    context,
  );
}

/** The net amount, or only the related taxes, and any tax the base includes. */
function buildBase(
  tax: Tax,
  segment: TaxSegment,
  line: TaxLine,
  context: TaxCalculationContext,
): LinearFunction {
  const baseTaxIds: string[] = findRelatedTaxIds(
    tax.relations.filter(
      ({ kind }: TaxRelation): boolean => kind === TaxRelationKind.baseIs,
    ),
    line,
    context,
  );
  const includedTaxIds: string[] = findAppliedTaxIds(
    tax,
    TaxRelationKind.baseIncludes,
    segment,
    line,
    context,
  );

  return sumLinearFunctions([
    ...(baseTaxIds.length === 0 ? [NET_AMOUNT_FUNCTION] : []),
    ...[...new Set([...baseTaxIds, ...includedTaxIds])].map(
      (taxId: string): LinearFunction => getTotal(segment, taxId),
    ),
  ]);
}

function buildTaxedSegments(
  formula: TaxFormula,
  range: NetAmountRange,
  base: LinearFunction,
  line: TaxLine,
  context: TaxCalculationContext,
): TaxPartsSegment[] {
  switch (formula.type) {
    case TaxFormulaType.orderFee:
      return [];
    case TaxFormulaType.percentage:
      return buildPercentageSegments(formula, range, base, line, context);
    case TaxFormulaType.unit:
      assertOrderCurrency(formula.currencyCode, context);

      return [
        {
          parts: [
            {
              amount: buildConstantFunction(
                multiplyFractions(
                  buildFractionFromDecimal(formula.amount),
                  formula.unitsAttributeKey === null
                    ? line.quantity
                    : getLineNumber(formula.unitsAttributeKey, line),
                ),
              ),
              base,
              treatment: { type: AppliedTaxTreatmentType.fixed },
            },
          ],
          range,
        },
      ];
  }
}

function buildTreatmentSegments(
  treatment: TaxTreatment,
  range: NetAmountRange,
  base: LinearFunction,
  followedTaxRates: readonly FollowedTaxRate[],
  line: TaxLine,
  context: TaxCalculationContext,
): TaxPartsSegment[] {
  switch (treatment.type) {
    case TaxTreatmentType.followItems:
      return buildFollowedSegments(followedTaxRates, range, base);
    case TaxTreatmentType.taxed:
      return buildTaxedSegments(treatment.formula, range, base, line, context);
    case TaxTreatmentType.untaxed:
      return [
        {
          parts: [
            {
              amount: ZERO_LINEAR_FUNCTION,
              base,
              treatment: {
                type: AppliedTaxTreatmentType.untaxed,
                untaxed: treatment,
              },
            },
          ],
          range,
        },
      ];
  }
}

/** Adds a tax to a segment that already has the taxes it is related to. */
export function applyTaxRule(
  { tax, taxRule }: AppliedTaxRule,
  segment: TaxSegment,
  followedTaxRates: readonly FollowedTaxRate[],
  line: TaxLine,
  context: TaxCalculationContext,
): TaxSegment[] {
  const credit: LinearFunction = sumLinearFunctions(
    findAppliedTaxIds(tax, TaxRelationKind.credits, segment, line, context).map(
      (taxId: string): LinearFunction => getTotal(segment, taxId),
    ),
  );

  return buildTreatmentSegments(
    taxRule.treatment,
    segment.range,
    buildBase(tax, segment, line, context),
    followedTaxRates,
    line,
    context,
  )
    .flatMap((partsSegment: TaxPartsSegment): TaxPartsSegment[] =>
      creditTaxParts(partsSegment, credit),
    )
    .map(({ parts, range }: TaxPartsSegment): TaxSegment => ({
      partsByTaxId: new Map([...segment.partsByTaxId, [tax.id, parts]]),
      range,
    }));
}
