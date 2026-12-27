import {
  type TaxAttributeTest,
  TaxAttributeTestType,
  type TaxCondition,
  TaxConditionType,
  type TaxNumberRange,
  type TaxSupplyKind,
} from '@pimiento/backend-tax-application';
import {
  type TaxAttributeCondition as TaxAttributeConditionMessage,
  type TaxCondition as TaxConditionMessage,
  type TaxNumberRange as TaxNumberRangeMessage,
  type TaxSupplyKind as TaxSupplyKindMessage,
} from '@pimiento/backend-tax-grpc';

import { TAX_ATTRIBUTE_SUBJECT_MESSAGES } from '../data/taxAttributeSubjectMessages.js';
import { TAX_BUYER_KIND_MESSAGES } from '../data/taxBuyerKindMessages.js';
import { TAX_PLACE_LEVEL_MESSAGES } from '../data/taxPlaceLevelMessages.js';
import { TAX_PLACE_MESSAGES } from '../data/taxPlaceMessages.js';
import { TAX_SUPPLY_KIND_MESSAGES } from '../data/taxSupplyKindMessages.js';

function buildTaxNumberRangeMessage(
  range: TaxNumberRange,
): TaxNumberRangeMessage {
  return { from: range.from ?? undefined, to: range.to ?? undefined };
}

function buildTaxAttributeTestMessage(
  test: TaxAttributeTest,
): NonNullable<TaxAttributeConditionMessage['test']> {
  switch (test.type) {
    case TaxAttributeTestType.flag:
      return { $case: 'flag', flag: test.flag };
    case TaxAttributeTestType.number:
      return {
        $case: 'number',
        number: buildTaxNumberRangeMessage(test.range),
      };
    case TaxAttributeTestType.presence:
      return { $case: 'present', present: test.isPresent };
    case TaxAttributeTestType.text:
      return {
        $case: 'text',
        text: { negated: test.isNegated, values: [...test.values] },
      };
  }
}

function buildConditionValue(
  condition: TaxCondition,
): NonNullable<TaxConditionMessage['condition']> {
  switch (condition.type) {
    case TaxConditionType.attribute:
      return {
        $case: 'attribute',
        attribute: {
          key: condition.key,
          subject: TAX_ATTRIBUTE_SUBJECT_MESSAGES[condition.subject],
          test: buildTaxAttributeTestMessage(condition.test),
        },
      };
    case TaxConditionType.buyerKind:
      return {
        $case: 'buyerKind',
        buyerKind: { kind: TAX_BUYER_KIND_MESSAGES[condition.buyerKind] },
      };
    case TaxConditionType.orderAmount:
      return {
        $case: 'orderAmount',
        orderAmount: {
          currencyCode: condition.currencyCode,
          range: buildTaxNumberRangeMessage(condition.range),
        },
      };
    case TaxConditionType.place:
      return {
        $case: 'place',
        place: {
          negated: condition.isNegated,
          place: TAX_PLACE_MESSAGES[condition.place],
          taxZoneIds: [...condition.taxZoneIds],
        },
      };
    case TaxConditionType.samePlace:
      return {
        $case: 'samePlace',
        samePlace: {
          first: TAX_PLACE_MESSAGES[condition.firstPlace],
          level: TAX_PLACE_LEVEL_MESSAGES[condition.level],
          negated: condition.isNegated,
          second: TAX_PLACE_MESSAGES[condition.secondPlace],
        },
      };
    case TaxConditionType.supplyKind:
      return {
        $case: 'supplyKind',
        supplyKind: {
          kinds: condition.supplyKinds.map(
            (supplyKind: TaxSupplyKind): TaxSupplyKindMessage =>
              TAX_SUPPLY_KIND_MESSAGES[supplyKind],
          ),
        },
      };
  }
}

export function buildTaxConditionMessage(
  condition: TaxCondition,
): TaxConditionMessage {
  return { condition: buildConditionValue(condition) };
}
