import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxFormulaType } from '../../../taxRules/domain/models/TaxFormulaType.js';
import { type TaxPercentageFormula } from '../../../taxRules/domain/models/TaxPercentageFormula.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { ONE_FRACTION } from '../data/oneFraction.js';
import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type ExactTaxLine } from '../models/ExactTaxLine.js';
import { type ExactTaxPart } from '../models/ExactTaxPart.js';
import { type FollowedTaxRate } from '../models/FollowedTaxRate.js';
import { type Fraction } from '../models/Fraction.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxBranch } from '../models/TaxBranch.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxExploration } from '../models/TaxExploration.js';
import { type TaxLine } from '../models/TaxLine.js';
import { UnknownTaxFactsError } from '../models/UnknownTaxFactsError.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { buildRateDecimal } from './buildRateDecimal.js';
import { buildTaxQuestion } from './buildTaxQuestion.js';
import { divideFractions } from './divideFractions.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { exploreTaxAssumptions } from './exploreTaxAssumptions.js';
import { multiplyFractions } from './multiplyFractions.js';
import { serializeValue } from './serializeValue.js';
import { sumFractions } from './sumFractions.js';

type FollowedItemRate = Omit<FollowedTaxRate, 'share'>;

interface FollowedItem {
  netAmount: Fraction;
  rate: FollowedItemRate | null;
}

function calculateRate(
  parts: readonly ExactTaxPart[],
  netAmount: Fraction,
): Decimal {
  const bases: Fraction[] = parts.map(({ base }: ExactTaxPart): Fraction =>
    evaluateLinearFunction(base, netAmount),
  );
  const amounts: Fraction[] = parts.map(
    ({ treatment }: ExactTaxPart, index: number): Fraction =>
      treatment.type === AppliedTaxTreatmentType.rate
        ? multiplyFractions(
            bases[index] ?? ZERO_FRACTION,
            buildFractionFromDecimal(treatment.rate),
          )
        : ZERO_FRACTION,
  );

  return buildRateDecimal(
    divideFractions(sumFractions(amounts), sumFractions(bases)),
  );
}

/** Several brackets become the one rate that gives the same tax. */
function buildItemRate(
  tax: Tax,
  { netAmount, parts }: ExactTaxLine,
): FollowedItemRate | null {
  const taxParts: ExactTaxPart[] = parts.filter(
    (part: ExactTaxPart): boolean => part.tax.id === tax.id,
  );
  const [firstPart]: ExactTaxPart[] = taxParts;

  if (
    firstPart === undefined ||
    firstPart.treatment.type === AppliedTaxTreatmentType.fixed
  ) {
    return null;
  }

  const { treatment }: TaxRule = firstPart.taxRule;
  const formula: TaxPercentageFormula | null =
    treatment.type === TaxTreatmentType.taxed &&
    treatment.formula.type === TaxFormulaType.percentage
      ? treatment.formula
      : null;
  const baseMultiplier: Decimal | null = formula?.baseMultiplier ?? null;

  return {
    baseMultiplier:
      baseMultiplier === null
        ? ONE_FRACTION
        : buildFractionFromDecimal(baseMultiplier),
    rateIncludesItself: formula?.rateIncludesItself ?? false,
    treatment:
      taxParts.length === 1
        ? firstPart.treatment
        : {
            rate: calculateRate(taxParts, netAmount),
            type: AppliedTaxTreatmentType.rate,
          },
  };
}

function buildFollowedItem(tax: Tax, item: ExactTaxLine): FollowedItem {
  return {
    netAmount: item.netAmount.numerator > 0n ? item.netAmount : ZERO_FRACTION,
    rate: buildItemRate(tax, item),
  };
}

function exploreItem(
  tax: Tax,
  item: TaxLine,
  context: TaxCalculationContext,
  evaluateItem: (item: TaxLine, context: TaxCalculationContext) => ExactTaxLine,
): FollowedItem {
  const exploration: TaxExploration<FollowedItem> = exploreTaxAssumptions(
    context.assumptions,
    (assumptions: readonly TaxAssumption[]): FollowedItem =>
      buildFollowedItem(tax, evaluateItem(item, { ...context, assumptions })),
    serializeValue,
  );

  if (!exploration.isAnswered) {
    throw new UnknownTaxFactsError(exploration.missingInputs);
  }

  const [branch]: readonly TaxBranch<FollowedItem>[] = exploration.branches;
  const [assumption]: readonly TaxAssumption[] = branch?.assumptions ?? [];

  if (assumption !== undefined) {
    throw new UnknownTaxFactsError([buildTaxQuestion(assumption)]);
  }

  return branch?.value ?? { netAmount: ZERO_FRACTION, rate: null };
}

/**
 * The shares of a shipping charge, by the net amount of each item. When fixed
 * taxes leave no net amount at all, the amounts sent decide.
 */
function buildShares(
  items: readonly FollowedItem[],
  line: TaxLine,
): Fraction[] {
  const netAmounts: Fraction[] = items.map(
    ({ netAmount }: FollowedItem): Fraction => netAmount,
  );
  const weights: Fraction[] = netAmounts.some(
    ({ numerator }: Fraction): boolean => numerator > 0n,
  )
    ? netAmounts
    : line.followedItems.map(({ amount }: TaxLine): Fraction => amount);
  const weightSum: Fraction = sumFractions(weights);

  return weights.map((weight: Fraction): Fraction =>
    divideFractions(weight, weightSum),
  );
}

/**
 * How a tax treats each item that a shipping charge follows. An item that the
 * tax does not reach, or taxes by unit, leaves its share without the tax.
 */
export function buildFollowedTaxRates(
  tax: Tax,
  line: TaxLine,
  context: TaxCalculationContext,
  evaluateItem: (item: TaxLine, context: TaxCalculationContext) => ExactTaxLine,
): FollowedTaxRate[] {
  const items: FollowedItem[] = line.followedItems.map(
    (item: TaxLine): FollowedItem =>
      exploreItem(tax, item, context, evaluateItem),
  );

  return buildShares(items, line).flatMap(
    (share: Fraction, index: number): FollowedTaxRate[] => {
      const rate: FollowedItemRate | null = items[index]?.rate ?? null;

      return rate === null ? [] : [{ ...rate, share }];
    },
  );
}
