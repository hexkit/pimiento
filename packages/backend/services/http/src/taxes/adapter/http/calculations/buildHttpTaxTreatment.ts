import {
  type TaxBracket as HttpTaxBracket,
  type TaxFormula,
  type TaxRate,
  type TaxTreatment as HttpTaxTreatment,
} from '@pimiento/backend-http';
import {
  type TaxBracket,
  type TaxedTreatment,
  type TaxPercentageFormula,
  type TaxTreatment,
} from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_BRACKET_MODE_BY_HTTP_TAX_BRACKET_MODE } from '../data/grpcTaxBracketModeByHttpTaxBracketMode.js';
import { GRPC_UNTAXED_CATEGORY_BY_HTTP_UNTAXED_CATEGORY } from '../data/grpcUntaxedCategoryByHttpUntaxedCategory.js';
import { buildHttpTaxDecimal } from './buildHttpTaxDecimal.js';
import { findHttpEnumValue } from './findHttpEnumValue.js';
import { requireAnsweredField } from './requireAnsweredField.js';

function buildHttpTaxRate(answeredRate: TaxPercentageFormula['rate']): TaxRate {
  const rate: NonNullable<TaxPercentageFormula['rate']> = requireAnsweredField(
    answeredRate,
    'the rate of a tax rule',
  );

  switch (rate.$case) {
    case 'brackets':
      return {
        brackets: rate.brackets.values.map(
          (bracket: TaxBracket): HttpTaxBracket => ({
            from: buildHttpTaxDecimal(bracket.from),
            rate: buildHttpTaxDecimal(bracket.rate),
          }),
        ),
        currencyCode: rate.brackets.currencyCode,
        mode: findHttpEnumValue(
          GRPC_TAX_BRACKET_MODE_BY_HTTP_TAX_BRACKET_MODE,
          rate.brackets.mode,
        ),
        type: 'brackets',
      };
    case 'flat':
      return { rate: buildHttpTaxDecimal(rate.flat), type: 'flat' };
  }
}

function buildHttpTaxFormula(
  answeredFormula: TaxedTreatment['formula'],
): TaxFormula {
  const formula: NonNullable<TaxedTreatment['formula']> = requireAnsweredField(
    answeredFormula,
    'the formula of a tax rule',
  );

  switch (formula.$case) {
    case 'orderFee':
      return {
        amount: buildHttpTaxDecimal(formula.orderFee.amount),
        currencyCode: formula.orderFee.currencyCode,
        type: 'order-fee',
      };
    case 'percentage':
      return {
        baseMultiplier:
          formula.percentage.baseMultiplier === undefined
            ? null
            : buildHttpTaxDecimal(formula.percentage.baseMultiplier),
        deductionAttributeKey: formula.percentage.deductionAttributeKey ?? null,
        rate: buildHttpTaxRate(formula.percentage.rate),
        rateIncludesItself: formula.percentage.rateIncludesItself,
        type: 'percentage',
      };
    case 'unit':
      return {
        amount: buildHttpTaxDecimal(formula.unit.amount),
        currencyCode: formula.unit.currencyCode,
        type: 'unit',
        unitsAttributeKey: formula.unit.unitsAttributeKey ?? null,
      };
  }
}

export function buildHttpTaxTreatment(
  taxTreatment: TaxTreatment | undefined,
): HttpTaxTreatment {
  const treatment: NonNullable<TaxTreatment['treatment']> =
    requireAnsweredField(
      taxTreatment?.treatment,
      'the treatment of a tax rule',
    );

  switch (treatment.$case) {
    case 'followItems':
      return { type: 'follow-items' };
    case 'taxed':
      return {
        formula: buildHttpTaxFormula(treatment.taxed.formula),
        type: 'taxed',
      };
    case 'untaxed':
      return {
        category: findHttpEnumValue(
          GRPC_UNTAXED_CATEGORY_BY_HTTP_UNTAXED_CATEGORY,
          treatment.untaxed.category,
        ),
        reason: treatment.untaxed.reason ?? null,
        reasonCode: treatment.untaxed.reasonCode ?? null,
        type: 'untaxed',
      };
  }
}
