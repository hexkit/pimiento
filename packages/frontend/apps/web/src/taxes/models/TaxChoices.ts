import {
  type Currency,
  type Tax,
  type TaxClass,
  type TaxRequirement,
  type TaxZone,
} from '@pimiento/backend-http';

export interface TaxChoices {
  currencies: readonly Currency[];
  taxClasses: readonly TaxClass[];
  taxes: readonly Tax[];
  taxRequirements: readonly TaxRequirement[];
  taxZones: readonly TaxZone[];
}
