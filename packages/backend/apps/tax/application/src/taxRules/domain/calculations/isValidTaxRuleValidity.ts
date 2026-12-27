import { isCalendarDate } from '../../../fields/domain/calculations/isCalendarDate.js';
import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { type TaxRuleValidity } from '../models/TaxRuleValidity.js';

export function isValidTaxRuleValidity(validity: TaxRuleValidity): boolean {
  return (
    isNullOr(validity.from, isCalendarDate) &&
    isNullOr(validity.to, isCalendarDate) &&
    (validity.from === null ||
      validity.to === null ||
      validity.from < validity.to)
  );
}
