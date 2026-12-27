import { type Prisma } from '../../../../generated/prisma/client.js';
import { collectTaxZoneIds } from '../../../../taxConditions/domain/calculations/collectTaxZoneIds.js';
import { type TaxCondition } from '../../../../taxConditions/domain/models/TaxCondition.js';
import { type TaxRelation } from '../../../domain/models/TaxRelation.js';

export function buildTaxRelationTaxZoneCreateInputs(
  storeId: string,
  taxId: string,
  relations: readonly TaxRelation[],
): Prisma.TaxRelationTaxZoneCreateManyInput[] {
  return collectTaxZoneIds(
    relations.flatMap(
      (relation: TaxRelation): readonly TaxCondition[] => relation.conditions,
    ),
  ).map((taxZoneId: string): Prisma.TaxRelationTaxZoneCreateManyInput => ({
    store_id: storeId,
    tax_id: taxId,
    tax_zone_id: taxZoneId,
  }));
}
