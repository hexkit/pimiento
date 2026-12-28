import { type TaxCondition } from '@pimiento/backend-tax-grpc';

import { requireReference } from '../../references/calculations/requireReference.js';
import { type SeedTaxCondition } from '../models/SeedTaxCondition.js';

export function buildTaxCondition(
  condition: SeedTaxCondition,
  zoneIdByName: ReadonlyMap<string, string>,
): TaxCondition {
  return 'zoneName' in condition
    ? {
        condition: {
          $case: 'place',
          place: {
            negated: !condition.isInZone,
            place: condition.place,
            taxZoneIds: [requireReference(zoneIdByName, condition.zoneName)],
          },
        },
      }
    : condition;
}
