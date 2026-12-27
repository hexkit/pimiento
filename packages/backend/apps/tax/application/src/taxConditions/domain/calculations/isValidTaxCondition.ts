import { isCurrencyCode } from '../../../fields/domain/calculations/isCurrencyCode.js';
import { isFilledText } from '../../../fields/domain/calculations/isFilledText.js';
import { isStorableText } from '../../../fields/domain/calculations/isStorableText.js';
import { type TaxAttributeTest } from '../models/TaxAttributeTest.js';
import { TaxAttributeTestType } from '../models/TaxAttributeTestType.js';
import { type TaxCondition } from '../models/TaxCondition.js';
import { TaxConditionType } from '../models/TaxConditionType.js';
import { isValidTaxNumberRange } from './isValidTaxNumberRange.js';

function isValidTaxAttributeTest(test: TaxAttributeTest): boolean {
  switch (test.type) {
    case TaxAttributeTestType.flag:
    case TaxAttributeTestType.presence:
      return true;
    case TaxAttributeTestType.number:
      return isValidTaxNumberRange(test.range);
    case TaxAttributeTestType.text:
      return test.values.length > 0 && test.values.every(isStorableText);
  }
}

export function isValidTaxCondition(condition: TaxCondition): boolean {
  switch (condition.type) {
    case TaxConditionType.attribute:
      return (
        isFilledText(condition.key) && isValidTaxAttributeTest(condition.test)
      );
    case TaxConditionType.buyerKind:
      return true;
    case TaxConditionType.orderAmount:
      return (
        isCurrencyCode(condition.currencyCode) &&
        isValidTaxNumberRange(condition.range)
      );
    case TaxConditionType.place:
      return condition.taxZoneIds.length > 0;
    case TaxConditionType.samePlace:
      return condition.firstPlace !== condition.secondPlace;
    case TaxConditionType.supplyKind:
      return condition.supplyKinds.length > 0;
  }
}
