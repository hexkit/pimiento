import {
  type Tax as HttpTax,
  type TaxRelation as HttpTaxRelation,
} from '@pimiento/backend-http';
import {
  type Tax,
  type TaxRelation,
  type TaxRounding,
} from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_EFFECT_BY_HTTP_TAX_EFFECT } from '../data/grpcTaxEffectByHttpTaxEffect.js';
import { GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE } from '../data/grpcTaxPlaceByHttpTaxPlace.js';
import { GRPC_TAX_RELATION_KIND_BY_HTTP_TAX_RELATION_KIND } from '../data/grpcTaxRelationKindByHttpTaxRelationKind.js';
import { GRPC_TAX_ROUNDING_LEVEL_BY_HTTP_TAX_ROUNDING_LEVEL } from '../data/grpcTaxRoundingLevelByHttpTaxRoundingLevel.js';
import { GRPC_TAX_ROUNDING_MODE_BY_HTTP_TAX_ROUNDING_MODE } from '../data/grpcTaxRoundingModeByHttpTaxRoundingMode.js';
import { GRPC_TAX_SCOPE_BY_HTTP_TAX_SCOPE } from '../data/grpcTaxScopeByHttpTaxScope.js';
import { buildHttpTaxCondition } from './buildHttpTaxCondition.js';
import { findHttpEnumValue } from './findHttpEnumValue.js';
import { requireAnsweredField } from './requireAnsweredField.js';

function buildHttpTaxRelation(relation: TaxRelation): HttpTaxRelation {
  return {
    conditions: relation.conditions.map(buildHttpTaxCondition),
    kind: findHttpEnumValue(
      GRPC_TAX_RELATION_KIND_BY_HTTP_TAX_RELATION_KIND,
      relation.kind,
    ),
    relatedTaxId: relation.relatedTaxId,
  };
}

export function buildHttpTax(answeredTax: Tax | undefined): HttpTax {
  const tax: Tax = requireAnsweredField(answeredTax, 'a tax');
  const rounding: TaxRounding = requireAnsweredField(
    tax.rounding,
    'the rounding of a tax',
  );

  return {
    effect: findHttpEnumValue(GRPC_TAX_EFFECT_BY_HTTP_TAX_EFFECT, tax.effect),
    id: tax.id,
    isNeverIncluded: tax.neverIncluded,
    name: tax.name,
    place: findHttpEnumValue(GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE, tax.place),
    relations: tax.relations.map(buildHttpTaxRelation),
    rounding: {
      level: findHttpEnumValue(
        GRPC_TAX_ROUNDING_LEVEL_BY_HTTP_TAX_ROUNDING_LEVEL,
        rounding.level,
      ),
      mode: findHttpEnumValue(
        GRPC_TAX_ROUNDING_MODE_BY_HTTP_TAX_ROUNDING_MODE,
        rounding.mode,
      ),
    },
    scope: findHttpEnumValue(GRPC_TAX_SCOPE_BY_HTTP_TAX_SCOPE, tax.scope),
    storeId: tax.storeId,
    taxZoneId: tax.taxZoneId,
  };
}
