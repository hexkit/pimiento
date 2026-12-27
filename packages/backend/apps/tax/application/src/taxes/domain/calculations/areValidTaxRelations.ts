import { isValidTaxCondition } from '../../../taxConditions/domain/calculations/isValidTaxCondition.js';
import { type TaxRelation } from '../models/TaxRelation.js';
import { TaxScope } from '../models/TaxScope.js';

export function areValidTaxRelations(
  relations: readonly TaxRelation[],
  scope: TaxScope,
): boolean {
  if (scope === TaxScope.order) {
    return relations.length === 0;
  }

  return relations.every((relation: TaxRelation): boolean =>
    relation.conditions.every(isValidTaxCondition),
  );
}
