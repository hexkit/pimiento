import {
  type TaxBracket,
  type TaxFormula,
  type TaxPercentageFormula,
  type TaxTreatment,
} from '@pimiento/backend-http';

import { untaxedCategoryChoices } from '../data/untaxedCategoryChoices.ts';
import { describeTaxAmount } from './describeTaxAmount.ts';
import { describeTaxPercentage } from './describeTaxPercentage.ts';
import { findChoiceLabel } from './findChoiceLabel.ts';

function describePercentage({
  baseMultiplier,
  deductionAttributeKey,
  rate,
}: TaxPercentageFormula): string {
  const rateText: string =
    rate.type === 'flat'
      ? describeTaxPercentage(rate.rate)
      : rate.brackets
          .map(
            (bracket: TaxBracket): string =>
              `${describeTaxPercentage(bracket.rate)} from ${describeTaxAmount(bracket.from, rate.currencyCode)}`,
          )
          .join(', ');
  const baseTexts: string[] = [
    ...(baseMultiplier === null
      ? []
      : [`on ${describeTaxPercentage(baseMultiplier)} of the price`]),
    ...(deductionAttributeKey === null
      ? []
      : [`after subtracting “${deductionAttributeKey}”`]),
  ];

  return baseTexts.length === 0
    ? rateText
    : `${rateText} (${baseTexts.join(', ')})`;
}

function describeFormula(formula: TaxFormula): string {
  switch (formula.type) {
    case 'order-fee':
      return describeTaxAmount(formula.amount, formula.currencyCode);
    case 'percentage':
      return describePercentage(formula);
    case 'unit':
      return `${describeTaxAmount(formula.amount, formula.currencyCode)} for each ${
        formula.unitsAttributeKey === null
          ? 'unit'
          : `unit of “${formula.unitsAttributeKey}”`
      }`;
  }
}

export function describeTaxTreatment(treatment: TaxTreatment): string {
  switch (treatment.type) {
    case 'follow-items':
      return 'The same tax as the items delivered';
    case 'taxed':
      return describeFormula(treatment.formula);
    case 'untaxed':
      return `No tax (${findChoiceLabel(untaxedCategoryChoices, treatment.category).toLowerCase()})`;
  }
}
