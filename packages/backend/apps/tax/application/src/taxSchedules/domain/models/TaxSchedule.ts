import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type TaxRequirement } from '../../../taxRequirements/domain/models/TaxRequirement.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { type TaxZone } from '../../../taxZones/domain/models/TaxZone.js';

/** What a store has in force on a date. The tax rules are ordered by rank. */
export interface TaxSchedule {
  storeId: string;
  taxClassIds: readonly string[];
  taxes: readonly Tax[];
  taxRequirements: readonly TaxRequirement[];
  taxRules: readonly TaxRule[];
  taxZones: readonly TaxZone[];
}
