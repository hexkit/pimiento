import { type TaxCondition } from '../models/TaxCondition.js';
import { TaxConditionType } from '../models/TaxConditionType.js';

export function collectTaxZoneIds(
  conditions: readonly TaxCondition[],
): string[] {
  return [
    ...new Set(
      conditions.flatMap((condition: TaxCondition): readonly string[] =>
        condition.type === TaxConditionType.place ? condition.taxZoneIds : [],
      ),
    ),
  ];
}
