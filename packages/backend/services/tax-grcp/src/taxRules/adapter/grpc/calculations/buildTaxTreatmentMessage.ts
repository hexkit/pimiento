import {
  type TaxBracket,
  type TaxFormula,
  TaxFormulaType,
  type TaxRate,
  TaxRateType,
  type TaxTreatment,
  TaxTreatmentType,
} from '@pimiento/backend-tax-application';
import {
  type TaxBracket as TaxBracketMessage,
  type TaxPercentageFormula as TaxPercentageFormulaMessage,
  type TaxTreatment as TaxTreatmentMessage,
  type TaxedTreatment as TaxedTreatmentMessage,
} from '@pimiento/backend-tax-grpc';

import { TAX_BRACKET_MODE_MESSAGES } from '../data/taxBracketModeMessages.js';
import { buildUntaxedTreatmentMessage } from './buildUntaxedTreatmentMessage.js';

function buildRateValue(
  rate: TaxRate,
): NonNullable<TaxPercentageFormulaMessage['rate']> {
  switch (rate.type) {
    case TaxRateType.brackets:
      return {
        $case: 'brackets',
        brackets: {
          currencyCode: rate.currencyCode,
          mode: TAX_BRACKET_MODE_MESSAGES[rate.mode],
          values: rate.brackets.map(
            (bracket: TaxBracket): TaxBracketMessage => ({
              from: bracket.from,
              rate: bracket.rate,
            }),
          ),
        },
      };
    case TaxRateType.flat:
      return { $case: 'flat', flat: rate.rate };
  }
}

function buildFormulaValue(
  formula: TaxFormula,
): NonNullable<TaxedTreatmentMessage['formula']> {
  switch (formula.type) {
    case TaxFormulaType.orderFee:
      return {
        $case: 'orderFee',
        orderFee: {
          amount: formula.amount,
          currencyCode: formula.currencyCode,
        },
      };
    case TaxFormulaType.percentage:
      return {
        $case: 'percentage',
        percentage: {
          baseMultiplier: formula.baseMultiplier ?? undefined,
          deductionAttributeKey: formula.deductionAttributeKey ?? undefined,
          rate: buildRateValue(formula.rate),
          rateIncludesItself: formula.rateIncludesItself,
        },
      };
    case TaxFormulaType.unit:
      return {
        $case: 'unit',
        unit: {
          amount: formula.amount,
          currencyCode: formula.currencyCode,
          unitsAttributeKey: formula.unitsAttributeKey ?? undefined,
        },
      };
  }
}

function buildTreatmentValue(
  treatment: TaxTreatment,
): NonNullable<TaxTreatmentMessage['treatment']> {
  switch (treatment.type) {
    case TaxTreatmentType.followItems:
      return { $case: 'followItems', followItems: {} };
    case TaxTreatmentType.taxed:
      return {
        $case: 'taxed',
        taxed: { formula: buildFormulaValue(treatment.formula) },
      };
    case TaxTreatmentType.untaxed:
      return {
        $case: 'untaxed',
        untaxed: buildUntaxedTreatmentMessage(treatment),
      };
  }
}

export function buildTaxTreatmentMessage(
  treatment: TaxTreatment,
): TaxTreatmentMessage {
  return { treatment: buildTreatmentValue(treatment) };
}
