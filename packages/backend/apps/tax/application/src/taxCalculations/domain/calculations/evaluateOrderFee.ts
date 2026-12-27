import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxFormulaType } from '../../../taxRules/domain/models/TaxFormulaType.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { isAnyTrue } from '../../../truths/domain/calculations/isAnyTrue.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { type AppliedTaxRule } from '../models/AppliedTaxRule.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type ExactTaxLine } from '../models/ExactTaxLine.js';
import { type ExactTaxPart } from '../models/ExactTaxPart.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { TaxLineType } from '../models/TaxLineType.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { assertOrderCurrency } from './assertOrderCurrency.js';
import { buildConstantFunction } from './buildConstantFunction.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { matchTaxRuleInZone } from './matchTaxRuleInZone.js';
import { requireDecided } from './requireDecided.js';

function buildOrderFeePart(
  { tax, taxRule }: AppliedTaxRule,
  context: TaxCalculationContext,
): ExactTaxPart {
  const { treatment }: TaxRule = taxRule;
  const part: Omit<ExactTaxPart, 'amount' | 'treatment'> = {
    base: ZERO_LINEAR_FUNCTION,
    isIncluded: false,
    tax,
    taxRule,
  };

  if (treatment.type === TaxTreatmentType.untaxed) {
    return {
      ...part,
      amount: ZERO_LINEAR_FUNCTION,
      treatment: { type: AppliedTaxTreatmentType.untaxed, untaxed: treatment },
    };
  }

  if (
    treatment.type === TaxTreatmentType.taxed &&
    treatment.formula.type === TaxFormulaType.orderFee
  ) {
    assertOrderCurrency(treatment.formula.currencyCode, context);

    return {
      ...part,
      amount: buildConstantFunction(
        buildFractionFromDecimal(treatment.formula.amount),
      ),
      treatment: { type: AppliedTaxTreatmentType.fixed },
    };
  }

  throw new Error('A tax of the order can only be a fee or untaxed');
}

/** A tax of the order applies once, when one of its items matches. */
export function evaluateOrderFee(
  tax: Tax,
  items: readonly TaxLine[],
  context: TaxCalculationContext,
): ExactTaxLine {
  const taxRule: TaxRule | undefined = context.schedule.taxRules.find(
    (candidate: TaxRule): boolean =>
      candidate.taxId === tax.id &&
      requireDecided(
        isAnyTrue(
          items.map((item: TaxLine): Truth<UnknownTaxFact> =>
            matchTaxRuleInZone({ tax, taxRule: candidate }, item, context),
          ),
        ),
      ),
  );

  return {
    hasExactNetAmount: true,
    line: {
      amount: ZERO_FRACTION,
      amountIncludesTax: false,
      id: tax.id,
      type: TaxLineType.orderFee,
    },
    netAmount: ZERO_FRACTION,
    parts:
      taxRule === undefined
        ? []
        : [buildOrderFeePart({ tax, taxRule }, context)],
  };
}
