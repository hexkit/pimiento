import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { areValidTaxRequirementSteps } from '../../domain/calculations/areValidTaxRequirementSteps.js';
import { type TaxRequirementToCreate } from '../models/TaxRequirementToCreate.js';

export function isValidTaxRequirementToCreate(
  taxRequirement: TaxRequirementToCreate,
): boolean {
  return (
    isValidName(taxRequirement.name) &&
    areValidTaxRequirementSteps(taxRequirement.steps)
  );
}
