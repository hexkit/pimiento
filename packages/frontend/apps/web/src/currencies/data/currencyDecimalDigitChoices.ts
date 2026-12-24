import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { MAXIMUM_CURRENCY_DECIMAL_DIGITS } from '../models/currencyAdministrationLimits.ts';

export const currencyDecimalDigitChoices: readonly SelectChoice[] = Array.from(
  { length: MAXIMUM_CURRENCY_DECIMAL_DIGITS + 1 },
  (_: unknown, decimalDigits: number): SelectChoice => ({
    label: String(decimalDigits),
    value: String(decimalDigits),
  }),
);
