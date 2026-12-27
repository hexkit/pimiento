import { normalizeTaxConditions } from '../../../taxConditions/domain/calculations/normalizeTaxConditions.js';
import { type TaxRelation } from '../models/TaxRelation.js';

export function normalizeTaxRelations(
  relations: readonly TaxRelation[],
): TaxRelation[] {
  return relations.map((relation: TaxRelation): TaxRelation => ({
    conditions: normalizeTaxConditions(relation.conditions),
    kind: relation.kind,
    relatedTaxId: relation.relatedTaxId.toLowerCase(),
  }));
}
