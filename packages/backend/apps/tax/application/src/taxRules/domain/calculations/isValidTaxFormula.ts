import { compareDecimals } from '../../../decimals/domain/calculations/compareDecimals.js';
import { isValidDecimal } from '../../../decimals/domain/calculations/isValidDecimal.js';
import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { isCurrencyCode } from '../../../fields/domain/calculations/isCurrencyCode.js';
import { isFilledText } from '../../../fields/domain/calculations/isFilledText.js';
import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { type TaxBracket } from '../models/TaxBracket.js';
import { type TaxFormula } from '../models/TaxFormula.js';
import { TaxFormulaType } from '../models/TaxFormulaType.js';
import { type TaxPercentageFormula } from '../models/TaxPercentageFormula.js';
import { type TaxRate } from '../models/TaxRate.js';
import { TaxRateType } from '../models/TaxRateType.js';

const ZERO: Decimal = { decimals: 0, value: 0n };
const ONE: Decimal = { decimals: 0, value: 1n };

function getRates(rate: TaxRate): Decimal[] {
  return rate.type === TaxRateType.flat
    ? [rate.rate]
    : rate.brackets.map((bracket: TaxBracket): Decimal => bracket.rate);
}

function areValidBracketThresholds(brackets: readonly TaxBracket[]): boolean {
  return (
    brackets.length > 0 &&
    brackets.every(({ from }: TaxBracket, index: number): boolean => {
      const previousBracket: TaxBracket | undefined = brackets[index - 1];

      return (
        isValidDecimal(from) &&
        (previousBracket === undefined
          ? compareDecimals(from, ZERO) === 0
          : compareDecimals(previousBracket.from, from) < 0)
      );
    })
  );
}

function isValidTaxPercentageFormula(formula: TaxPercentageFormula): boolean {
  const areValidRates: boolean = getRates(formula.rate).every(
    (rate: Decimal): boolean =>
      isValidDecimal(rate) &&
      (!formula.rateIncludesItself || compareDecimals(rate, ONE) < 0),
  );

  return (
    areValidRates &&
    (formula.rate.type === TaxRateType.flat ||
      (isCurrencyCode(formula.rate.currencyCode) &&
        areValidBracketThresholds(formula.rate.brackets))) &&
    isNullOr(formula.baseMultiplier, isValidDecimal) &&
    isNullOr(formula.deductionAttributeKey, isFilledText)
  );
}

export function isValidTaxFormula(formula: TaxFormula): boolean {
  switch (formula.type) {
    case TaxFormulaType.orderFee:
      return (
        isValidDecimal(formula.amount) && isCurrencyCode(formula.currencyCode)
      );
    case TaxFormulaType.percentage:
      return isValidTaxPercentageFormula(formula);
    case TaxFormulaType.unit:
      return (
        isValidDecimal(formula.amount) &&
        isCurrencyCode(formula.currencyCode) &&
        isNullOr(formula.unitsAttributeKey, isFilledText)
      );
  }
}
