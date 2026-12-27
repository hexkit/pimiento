import {
  type TaxRelation as PrismaTaxRelation,
  type TaxRelationKind as PrismaTaxRelationKind,
  type TaxRoundingMode as PrismaTaxRoundingMode,
} from '../../../../generated/prisma/client.js';
import { taxConditionsSchema } from '../../../../taxConditions/adapter/prisma/schemas/taxConditionsSchema.js';
import { TaxPlace } from '../../../../taxConditions/domain/models/TaxPlace.js';
import { type Tax } from '../../../domain/models/Tax.js';
import { TaxEffect } from '../../../domain/models/TaxEffect.js';
import { type TaxRelation } from '../../../domain/models/TaxRelation.js';
import { TaxRelationKind } from '../../../domain/models/TaxRelationKind.js';
import { TaxRoundingLevel } from '../../../domain/models/TaxRoundingLevel.js';
import { TaxRoundingMode } from '../../../domain/models/TaxRoundingMode.js';
import { TaxScope } from '../../../domain/models/TaxScope.js';
import { type PrismaTaxWithRelations } from '../models/PrismaTaxWithRelations.js';

const taxRoundingModeByColumn: Record<PrismaTaxRoundingMode, TaxRoundingMode> =
  {
    down: TaxRoundingMode.down,
    half_even: TaxRoundingMode.halfEven,
    half_up: TaxRoundingMode.halfUp,
    up: TaxRoundingMode.up,
  };

const taxRelationKindByColumn: Record<PrismaTaxRelationKind, TaxRelationKind> =
  {
    base_includes: TaxRelationKind.baseIncludes,
    base_is: TaxRelationKind.baseIs,
    credits: TaxRelationKind.credits,
    replaces: TaxRelationKind.replaces,
  };

export function buildTax(tax: PrismaTaxWithRelations): Tax {
  return {
    createdAt: tax.created_at,
    effect: TaxEffect[tax.effect],
    id: tax.id,
    isNeverIncluded: tax.is_never_included,
    name: tax.name,
    place: TaxPlace[tax.place],
    relations: tax.relations.map(
      (relation: PrismaTaxRelation): TaxRelation => ({
        conditions: taxConditionsSchema.parse(relation.conditions),
        kind: taxRelationKindByColumn[relation.kind],
        relatedTaxId: relation.related_tax_id,
      }),
    ),
    rounding: {
      level: TaxRoundingLevel[tax.rounding_level],
      mode: taxRoundingModeByColumn[tax.rounding_mode],
    },
    scope: TaxScope[tax.scope],
    storeId: tax.store_id,
    taxZoneId: tax.tax_zone_id,
    updatedAt: tax.updated_at,
  };
}
