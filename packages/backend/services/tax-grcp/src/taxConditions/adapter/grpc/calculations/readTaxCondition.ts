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

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { requireField } from '../../../../messages/adapter/grpc/calculations/requireField.js';
import { TAX_ATTRIBUTE_SUBJECT_MESSAGES } from '../data/taxAttributeSubjectMessages.js';
import { TAX_BUYER_KIND_MESSAGES } from '../data/taxBuyerKindMessages.js';
import { TAX_PLACE_LEVEL_MESSAGES } from '../data/taxPlaceLevelMessages.js';
import { TAX_PLACE_MESSAGES } from '../data/taxPlaceMessages.js';
import { TAX_SUPPLY_KIND_MESSAGES } from '../data/taxSupplyKindMessages.js';

type TaxConditionValue = NonNullable<TaxConditionMessage['condition']>;
type TaxAttributeTestValue = NonNullable<TaxAttributeConditionMessage['test']>;

function readTaxNumberRange(
  range: TaxNumberRangeMessage | undefined,
): TaxNumberRange {
  return { from: range?.from ?? null, to: range?.to ?? null };
}

function readTaxAttributeTest(test: TaxAttributeTestValue): TaxAttributeTest {
  switch (test.$case) {
    case 'flag':
      return { flag: test.flag, type: TaxAttributeTestType.flag };
    case 'number':
      return {
        range: readTaxNumberRange(test.number),
        type: TaxAttributeTestType.number,
      };
    case 'present':
      return { isPresent: test.present, type: TaxAttributeTestType.presence };
    case 'text':
      return {
        isNegated: test.text.negated,
        type: TaxAttributeTestType.text,
        values: test.text.values,
      };
  }
}

export function readTaxCondition(message: TaxConditionMessage): TaxCondition {
  const condition: TaxConditionValue = requireField(message.condition);

  switch (condition.$case) {
    case 'attribute':
      return {
        key: condition.attribute.key,
        subject: readEnumMessage(
          TAX_ATTRIBUTE_SUBJECT_MESSAGES,
          condition.attribute.subject,
        ),
        test: readTaxAttributeTest(requireField(condition.attribute.test)),
        type: TaxConditionType.attribute,
      };
    case 'buyerKind':
      return {
        buyerKind: readEnumMessage(
          TAX_BUYER_KIND_MESSAGES,
          condition.buyerKind.kind,
        ),
        type: TaxConditionType.buyerKind,
      };
    case 'orderAmount':
      return {
        currencyCode: condition.orderAmount.currencyCode,
        range: readTaxNumberRange(condition.orderAmount.range),
        type: TaxConditionType.orderAmount,
      };
    case 'place':
      return {
        isNegated: condition.place.negated,
        place: readEnumMessage(TAX_PLACE_MESSAGES, condition.place.place),
        taxZoneIds: condition.place.taxZoneIds,
        type: TaxConditionType.place,
      };
    case 'samePlace':
      return {
        firstPlace: readEnumMessage(
          TAX_PLACE_MESSAGES,
          condition.samePlace.first,
        ),
        isNegated: condition.samePlace.negated,
        level: readEnumMessage(
          TAX_PLACE_LEVEL_MESSAGES,
          condition.samePlace.level,
        ),
        secondPlace: readEnumMessage(
          TAX_PLACE_MESSAGES,
          condition.samePlace.second,
        ),
        type: TaxConditionType.samePlace,
      };
    case 'supplyKind':
      return {
        supplyKinds: condition.supplyKind.kinds.map(
          (kind: TaxSupplyKindMessage): TaxSupplyKind =>
            readEnumMessage(TAX_SUPPLY_KIND_MESSAGES, kind),
        ),
        type: TaxConditionType.supplyKind,
      };
  }
}
