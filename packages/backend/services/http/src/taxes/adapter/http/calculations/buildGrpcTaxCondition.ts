import {
  type TaxAttributeTestCreation,
  type TaxConditionCreation,
  type TaxNumberRangeCreation,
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
import { buildGrpcOptionalTaxDecimal } from './buildGrpcOptionalTaxDecimal.js';

function buildGrpcTaxNumberRange({
  from,
  to,
}: TaxNumberRangeCreation): TaxNumberRange {
  return {
    from: buildGrpcOptionalTaxDecimal(from),
    to: buildGrpcOptionalTaxDecimal(to),
  };
}

function buildAttributeTestValue(
  test: TaxAttributeTestCreation,
): NonNullable<TaxAttributeCondition['test']> {
  switch (test.type) {
    case 'flag':
      return { $case: 'flag', flag: test.flag };
    case 'number':
      return { $case: 'number', number: buildGrpcTaxNumberRange(test.range) };
    case 'presence':
      return { $case: 'present', present: test.isPresent };
    case 'text':
      return {
        $case: 'text',
        text: { negated: test.isNegated, values: test.values },
      };
  }
}

function buildConditionValue(
  condition: TaxConditionCreation,
): NonNullable<TaxCondition['condition']> {
  switch (condition.type) {
    case 'attribute':
      return {
        $case: 'attribute',
        attribute: {
          key: condition.key,
          subject:
            GRPC_TAX_ATTRIBUTE_SUBJECT_BY_HTTP_TAX_ATTRIBUTE_SUBJECT[
              condition.subject
            ],
          test: buildAttributeTestValue(condition.test),
        },
      };
    case 'buyer-kind':
      return {
        $case: 'buyerKind',
        buyerKind: {
          kind: GRPC_TAX_BUYER_KIND_BY_HTTP_TAX_BUYER_KIND[condition.buyerKind],
        },
      };
    case 'order-amount':
      return {
        $case: 'orderAmount',
        orderAmount: {
          currencyCode: condition.currencyCode,
          range: buildGrpcTaxNumberRange(condition.range),
        },
      };
    case 'place':
      return {
        $case: 'place',
        place: {
          negated: condition.isNegated,
          place: GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE[condition.place],
          taxZoneIds: condition.taxZoneIds,
        },
      };
    case 'same-place':
      return {
        $case: 'samePlace',
        samePlace: {
          first: GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE[condition.firstPlace],
          level: GRPC_TAX_PLACE_LEVEL_BY_HTTP_TAX_PLACE_LEVEL[condition.level],
          negated: condition.isNegated,
          second: GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE[condition.secondPlace],
        },
      };
    case 'supply-kind':
      return {
        $case: 'supplyKind',
        supplyKind: {
          kinds: condition.supplyKinds.map(
            (supplyKind: HttpTaxSupplyKind): TaxSupplyKind =>
              GRPC_TAX_SUPPLY_KIND_BY_HTTP_TAX_SUPPLY_KIND[supplyKind],
          ),
        },
      };
  }
}

export function buildGrpcTaxCondition(
  condition: TaxConditionCreation,
): TaxCondition {
  return { condition: buildConditionValue(condition) };
}
