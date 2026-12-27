import { normalizeUuids } from '../../../uuid/domain/calculations/normalizeUuids.js';
import { type TaxCondition } from '../models/TaxCondition.js';
import { TaxConditionType } from '../models/TaxConditionType.js';

export function normalizeTaxConditions(
  conditions: readonly TaxCondition[],
): TaxCondition[] {
  return conditions.map((condition: TaxCondition): TaxCondition =>
    condition.type === TaxConditionType.place
      ? { ...condition, taxZoneIds: normalizeUuids(condition.taxZoneIds) }
      : condition,
  );
}
