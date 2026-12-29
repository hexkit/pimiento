import {
  type TaxAttributeTest,
  type TaxCondition as HttpTaxCondition,
  type TaxNumberRange as HttpTaxNumberRange,
  type TaxSupplyKind as HttpTaxSupplyKind,
} from '@pimiento/backend-http';
import {
  type TaxAttributeCondition,
  type TaxCondition,
  type TaxNumberRange,
  type TaxSupplyKind,
} from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_ATTRIBUTE_SUBJECT_BY_HTTP_TAX_ATTRIBUTE_SUBJECT } from '../data/grpcTaxAttributeSubjectByHttpTaxAttributeSubject.js';
import { GRPC_TAX_BUYER_KIND_BY_HTTP_TAX_BUYER_KIND } from '../data/grpcTaxBuyerKindByHttpTaxBuyerKind.js';
import { GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE } from '../data/grpcTaxPlaceByHttpTaxPlace.js';
import { GRPC_TAX_PLACE_LEVEL_BY_HTTP_TAX_PLACE_LEVEL } from '../data/grpcTaxPlaceLevelByHttpTaxPlaceLevel.js';
import { GRPC_TAX_SUPPLY_KIND_BY_HTTP_TAX_SUPPLY_KIND } from '../data/grpcTaxSupplyKindByHttpTaxSupplyKind.js';
import { buildHttpTaxDecimal } from './buildHttpTaxDecimal.js';
import { findHttpEnumValue } from './findHttpEnumValue.js';
import { requireAnsweredField } from './requireAnsweredField.js';

function buildHttpTaxNumberRange(
  range: TaxNumberRange | undefined,
): HttpTaxNumberRange {
  const { from, to }: TaxNumberRange = requireAnsweredField(
    range,
    'the range of a tax condition',
  );

  return {
    from: from === undefined ? null : buildHttpTaxDecimal(from),
    to: to === undefined ? null : buildHttpTaxDecimal(to),
  };
}

function buildHttpTaxAttributeTest(
  answeredTest: TaxAttributeCondition['test'],
): TaxAttributeTest {
  const test: NonNullable<TaxAttributeCondition['test']> = requireAnsweredField(
    answeredTest,
    'the test of a tax condition',
  );

  switch (test.$case) {
    case 'flag':
      return { flag: test.flag, type: 'flag' };
    case 'number':
      return { range: buildHttpTaxNumberRange(test.number), type: 'number' };
    case 'present':
      return { isPresent: test.present, type: 'presence' };
    case 'text':
      return {
        isNegated: test.text.negated,
        type: 'text',
        values: test.text.values,
      };
  }
}

export function buildHttpTaxCondition(
  taxCondition: TaxCondition,
): HttpTaxCondition {
  const condition: NonNullable<TaxCondition['condition']> =
    requireAnsweredField(taxCondition.condition, 'a tax condition');

  switch (condition.$case) {
    case 'attribute':
      return {
        key: condition.attribute.key,
        subject: findHttpEnumValue(
          GRPC_TAX_ATTRIBUTE_SUBJECT_BY_HTTP_TAX_ATTRIBUTE_SUBJECT,
          condition.attribute.subject,
        ),
        test: buildHttpTaxAttributeTest(condition.attribute.test),
        type: 'attribute',
      };
    case 'buyerKind':
      return {
        buyerKind: findHttpEnumValue(
          GRPC_TAX_BUYER_KIND_BY_HTTP_TAX_BUYER_KIND,
          condition.buyerKind.kind,
        ),
        type: 'buyer-kind',
      };
    case 'orderAmount':
      return {
        currencyCode: condition.orderAmount.currencyCode,
        range: buildHttpTaxNumberRange(condition.orderAmount.range),
        type: 'order-amount',
      };
    case 'place':
      return {
        isNegated: condition.place.negated,
        place: findHttpEnumValue(
          GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE,
          condition.place.place,
        ),
        taxZoneIds: condition.place.taxZoneIds,
        type: 'place',
      };
    case 'samePlace':
      return {
        firstPlace: findHttpEnumValue(
          GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE,
          condition.samePlace.first,
        ),
        isNegated: condition.samePlace.negated,
        level: findHttpEnumValue(
          GRPC_TAX_PLACE_LEVEL_BY_HTTP_TAX_PLACE_LEVEL,
          condition.samePlace.level,
        ),
        secondPlace: findHttpEnumValue(
          GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE,
          condition.samePlace.second,
        ),
        type: 'same-place',
      };
    case 'supplyKind':
      return {
        supplyKinds: condition.supplyKind.kinds.map(
          (supplyKind: TaxSupplyKind): HttpTaxSupplyKind =>
            findHttpEnumValue(
              GRPC_TAX_SUPPLY_KIND_BY_HTTP_TAX_SUPPLY_KIND,
              supplyKind,
            ),
        ),
        type: 'supply-kind',
      };
  }
}
