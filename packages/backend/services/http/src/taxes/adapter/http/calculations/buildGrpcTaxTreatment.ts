import {
  type TaxBracket as HttpTaxBracket,
  type TaxFormulaCreation,
  type TaxRateCreation,
  type TaxTreatmentCreation,
} from '@pimiento/backend-http';
import {
  type TaxBracket,
  type TaxedTreatment,
  type TaxPercentageFormula,
  type TaxTreatment,
} from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_BRACKET_MODE_BY_HTTP_TAX_BRACKET_MODE } from '../data/grpcTaxBracketModeByHttpTaxBracketMode.js';
import { GRPC_UNTAXED_CATEGORY_BY_HTTP_UNTAXED_CATEGORY } from '../data/grpcUntaxedCategoryByHttpUntaxedCategory.js';
import { buildGrpcOptionalTaxDecimal } from './buildGrpcOptionalTaxDecimal.js';
import { buildGrpcTaxDecimal } from './buildGrpcTaxDecimal.js';

function buildRateValue(
  rate: TaxRateCreation,
): NonNullable<TaxPercentageFormula['rate']> {
  switch (rate.type) {
    case 'brackets':
      return {
        $case: 'brackets',
        brackets: {
          currencyCode: rate.currencyCode,
          mode: GRPC_TAX_BRACKET_MODE_BY_HTTP_TAX_BRACKET_MODE[rate.mode],
          values: rate.brackets.map((bracket: HttpTaxBracket): TaxBracket => ({
            from: buildGrpcTaxDecimal(bracket.from),
            rate: buildGrpcTaxDecimal(bracket.rate),
          })),
        },
      };
    case 'flat':
      return { $case: 'flat', flat: buildGrpcTaxDecimal(rate.rate) };
  }
}

function buildFormulaValue(
  formula: TaxFormulaCreation,
): NonNullable<TaxedTreatment['formula']> {
  switch (formula.type) {
    case 'order-fee':
      return {
        $case: 'orderFee',
        orderFee: {
          amount: buildGrpcTaxDecimal(formula.amount),
          currencyCode: formula.currencyCode,
        },
      };
    case 'percentage':
      return {
        $case: 'percentage',
        percentage: {
          baseMultiplier: buildGrpcOptionalTaxDecimal(formula.baseMultiplier),
          deductionAttributeKey: formula.deductionAttributeKey ?? undefined,
          rate: buildRateValue(formula.rate),
          rateIncludesItself: formula.rateIncludesItself,
        },
      };
    case 'unit':
      return {
        $case: 'unit',
        unit: {
          amount: buildGrpcTaxDecimal(formula.amount),
          currencyCode: formula.currencyCode,
          unitsAttributeKey: formula.unitsAttributeKey ?? undefined,
        },
      };
  }
}

function buildTreatmentValue(
  treatment: TaxTreatmentCreation,
): NonNullable<TaxTreatment['treatment']> {
  switch (treatment.type) {
    case 'follow-items':
      return { $case: 'followItems', followItems: {} };
    case 'taxed':
      return {
        $case: 'taxed',
        taxed: { formula: buildFormulaValue(treatment.formula) },
      };
    case 'untaxed':
      return {
        $case: 'untaxed',
        untaxed: {
          category:
            GRPC_UNTAXED_CATEGORY_BY_HTTP_UNTAXED_CATEGORY[treatment.category],
          reason: treatment.reason ?? undefined,
          reasonCode: treatment.reasonCode ?? undefined,
        },
      };
  }
}

export function buildGrpcTaxTreatment(
  treatment: TaxTreatmentCreation,
): TaxTreatment {
  return { treatment: buildTreatmentValue(treatment) };
}
