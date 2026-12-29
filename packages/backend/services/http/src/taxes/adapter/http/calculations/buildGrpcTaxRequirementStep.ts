import { type TaxRequirementStepCreation } from '@pimiento/backend-http';
import { type TaxRequirementStep } from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_REQUIREMENT_ACTOR_BY_HTTP_TAX_REQUIREMENT_ACTOR } from '../data/grpcTaxRequirementActorByHttpTaxRequirementActor.js';

export function buildGrpcTaxRequirementStep(
  step: TaxRequirementStepCreation,
): TaxRequirementStep {
  return {
    actor: GRPC_TAX_REQUIREMENT_ACTOR_BY_HTTP_TAX_REQUIREMENT_ACTOR[step.actor],
    instructions: step.instructions ?? undefined,
    name: step.name,
  };
}
