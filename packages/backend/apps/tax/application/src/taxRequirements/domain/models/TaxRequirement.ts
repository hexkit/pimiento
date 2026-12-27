import { type TaxRequirementScope } from './TaxRequirementScope.js';
import { type TaxRequirementStep } from './TaxRequirementStep.js';

export interface TaxRequirement {
  createdAt: Date;
  id: string;
  name: string;
  scope: TaxRequirementScope;
  steps: readonly TaxRequirementStep[];
  storeId: string;
  updatedAt: Date;
}
