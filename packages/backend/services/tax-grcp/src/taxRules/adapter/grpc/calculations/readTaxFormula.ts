import {
  type TaxBracket,
  type TaxFormula,
  TaxFormulaType,
  type TaxRate,
  TaxRateType,
} from '@pimiento/backend-tax-application';
import {
  type TaxBracket as TaxBracketMessage,
  type TaxPercentageFormula as TaxPercentageFormulaMessage,
  type TaxedTreatment as TaxedTreatmentMessage,
} from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { requireField } from '../../../../messages/adapter/grpc/calculations/requireField.js';
import { TAX_BRACKET_MODE_MESSAGES } from '../data/taxBracketModeMessages.js';

function readTaxRate(rate: TaxPercentageFormulaMessage['rate']): TaxRate {
  const value: NonNullable<TaxPercentageFormulaMessage['rate']> =
    requireField(rate);

  switch (value.$case) {
    case 'brackets':
      return {
        brackets: value.brackets.values.map(
          (bracket: TaxBracketMessage): TaxBracket => ({
            from: requireField(bracket.from),
            rate: requireField(bracket.rate),
          }),
        ),
        currencyCode: value.brackets.currencyCode,
        mode: readEnumMessage(TAX_BRACKET_MODE_MESSAGES, value.brackets.mode),
        type: TaxRateType.brackets,
      };
    case 'flat':
      return { rate: value.flat, type: TaxRateType.flat };
  }
}

export function readTaxFormula(message: TaxedTreatmentMessage): TaxFormula {
  const formula: NonNullable<TaxedTreatmentMessage['formula']> = requireField(
    message.formula,
  );

  switch (formula.$case) {
    case 'orderFee':
      return {
        amount: requireField(formula.orderFee.amount),
        currencyCode: formula.orderFee.currencyCode,
        type: TaxFormulaType.orderFee,
      };
    case 'percentage':
      return {
        baseMultiplier: formula.percentage.baseMultiplier ?? null,
        deductionAttributeKey: formula.percentage.deductionAttributeKey ?? null,
        rate: readTaxRate(formula.percentage.rate),
        rateIncludesItself: formula.percentage.rateIncludesItself,
        type: TaxFormulaType.percentage,
      };
    case 'unit':
      return {
        amount: requireField(formula.unit.amount),
        currencyCode: formula.unit.currencyCode,
        type: TaxFormulaType.unit,
        unitsAttributeKey: formula.unit.unitsAttributeKey ?? null,
      };
  }
}
