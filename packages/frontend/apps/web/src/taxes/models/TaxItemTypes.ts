import {
  type Tax,
  type TaxCreation,
  type TaxRequirement,
  type TaxRequirementCreation,
  type TaxRequirementUpdate,
  type TaxUpdate,
  type TaxZone,
  type TaxZoneCreation,
  type TaxZoneUpdate,
} from '@pimiento/backend-http';

export interface TaxItemTypes {
  tax: { creation: TaxCreation; item: Tax; update: TaxUpdate };
  taxRequirement: {
    creation: TaxRequirementCreation;
    item: TaxRequirement;
    update: TaxRequirementUpdate;
  };
  taxZone: {
    creation: TaxZoneCreation;
    item: TaxZone;
    update: TaxZoneUpdate;
  };
}
