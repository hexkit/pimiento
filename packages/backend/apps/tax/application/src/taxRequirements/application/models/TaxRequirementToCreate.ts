import { type TaxRequirementScope } from '../../domain/models/TaxRequirementScope.js';
import { type TaxRequirementStep } from '../../domain/models/TaxRequirementStep.js';

export interface TaxRequirementToCreate {
  name: string;
  scope: TaxRequirementScope;
  steps: readonly TaxRequirementStep[];
}
