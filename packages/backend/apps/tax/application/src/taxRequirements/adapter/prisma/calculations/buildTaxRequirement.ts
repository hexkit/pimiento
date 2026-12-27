import { type TaxRequirementStep as PrismaTaxRequirementStep } from '../../../../generated/prisma/client.js';
import { type TaxRequirement } from '../../../domain/models/TaxRequirement.js';
import { TaxRequirementActor } from '../../../domain/models/TaxRequirementActor.js';
import { TaxRequirementScope } from '../../../domain/models/TaxRequirementScope.js';
import { type TaxRequirementStep } from '../../../domain/models/TaxRequirementStep.js';
import { type PrismaTaxRequirementWithSteps } from '../models/PrismaTaxRequirementWithSteps.js';

export function buildTaxRequirement(
  taxRequirement: PrismaTaxRequirementWithSteps,
): TaxRequirement {
  return {
    createdAt: taxRequirement.created_at,
    id: taxRequirement.id,
    name: taxRequirement.name,
    scope: TaxRequirementScope[taxRequirement.scope],
    steps: taxRequirement.steps.map(
      (step: PrismaTaxRequirementStep): TaxRequirementStep => ({
        actor: TaxRequirementActor[step.actor],
        instructions: step.instructions,
        name: step.name,
      }),
    ),
    storeId: taxRequirement.store_id,
    updatedAt: taxRequirement.updated_at,
  };
}
