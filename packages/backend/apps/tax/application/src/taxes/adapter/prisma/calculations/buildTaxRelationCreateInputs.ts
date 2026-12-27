import { type Prisma } from '../../../../generated/prisma/client.js';
import { buildJsonValue } from '../../../../prisma/adapter/calculations/buildJsonValue.js';
import { type TaxRelation } from '../../../domain/models/TaxRelation.js';

export function buildTaxRelationCreateInputs(
  storeId: string,
  taxId: string,
  relations: readonly TaxRelation[],
): Prisma.TaxRelationCreateManyInput[] {
  return relations.map(
    (
      relation: TaxRelation,
      position: number,
    ): Prisma.TaxRelationCreateManyInput => ({
      conditions: buildJsonValue(relation.conditions),
      kind: relation.kind,
      position,
      related_tax_id: relation.relatedTaxId,
      store_id: storeId,
      tax_id: taxId,
    }),
  );
}
