import { type Tax, type TaxRelation } from '@pimiento/backend-tax-application';
import {
  type Tax as TaxMessage,
  type TaxRelation as TaxRelationMessage,
} from '@pimiento/backend-tax-grpc';

import { buildTaxConditionMessage } from '../../../../taxConditions/adapter/grpc/calculations/buildTaxConditionMessage.js';
import { TAX_PLACE_MESSAGES } from '../../../../taxConditions/adapter/grpc/data/taxPlaceMessages.js';
import { TAX_EFFECT_MESSAGES } from '../data/taxEffectMessages.js';
import { TAX_RELATION_KIND_MESSAGES } from '../data/taxRelationKindMessages.js';
import { TAX_ROUNDING_LEVEL_MESSAGES } from '../data/taxRoundingLevelMessages.js';
import { TAX_ROUNDING_MODE_MESSAGES } from '../data/taxRoundingModeMessages.js';
import { TAX_SCOPE_MESSAGES } from '../data/taxScopeMessages.js';

export function buildTaxMessage(tax: Tax): TaxMessage {
  return {
    createdAt: tax.createdAt,
    effect: TAX_EFFECT_MESSAGES[tax.effect],
    id: tax.id,
    name: tax.name,
    neverIncluded: tax.isNeverIncluded,
    place: TAX_PLACE_MESSAGES[tax.place],
    relations: tax.relations.map(
      (relation: TaxRelation): TaxRelationMessage => ({
        conditions: relation.conditions.map(buildTaxConditionMessage),
        kind: TAX_RELATION_KIND_MESSAGES[relation.kind],
        relatedTaxId: relation.relatedTaxId,
      }),
    ),
    rounding: {
      level: TAX_ROUNDING_LEVEL_MESSAGES[tax.rounding.level],
      mode: TAX_ROUNDING_MODE_MESSAGES[tax.rounding.mode],
    },
    scope: TAX_SCOPE_MESSAGES[tax.scope],
    storeId: tax.storeId,
    taxZoneId: tax.taxZoneId,
    updatedAt: tax.updatedAt,
  };
}
