import {
  type TaxRequirement,
  type TaxRequirementStep,
} from '@pimiento/backend-tax-application';
import {
  type TaxRequirement as TaxRequirementMessage,
  type TaxRequirementStep as TaxRequirementStepMessage,
} from '@pimiento/backend-tax-grpc';

import { TAX_REQUIREMENT_ACTOR_MESSAGES } from '../data/taxRequirementActorMessages.js';
import { TAX_REQUIREMENT_SCOPE_MESSAGES } from '../data/taxRequirementScopeMessages.js';

export function buildTaxRequirementMessage(
  taxRequirement: TaxRequirement,
): TaxRequirementMessage {
  return {
    createdAt: taxRequirement.createdAt,
    id: taxRequirement.id,
    name: taxRequirement.name,
    scope: TAX_REQUIREMENT_SCOPE_MESSAGES[taxRequirement.scope],
    steps: taxRequirement.steps.map(
      (step: TaxRequirementStep): TaxRequirementStepMessage => ({
        actor: TAX_REQUIREMENT_ACTOR_MESSAGES[step.actor],
        instructions: step.instructions ?? undefined,
        name: step.name,
      }),
    ),
    storeId: taxRequirement.storeId,
    updatedAt: taxRequirement.updatedAt,
  };
}
