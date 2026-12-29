import {
  type TaxRequirement as HttpTaxRequirement,
  type TaxRequirementStep as HttpTaxRequirementStep,
} from '@pimiento/backend-http';
import {
  type TaxRequirement,
  type TaxRequirementStep,
} from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_REQUIREMENT_ACTOR_BY_HTTP_TAX_REQUIREMENT_ACTOR } from '../data/grpcTaxRequirementActorByHttpTaxRequirementActor.js';
import { GRPC_TAX_REQUIREMENT_SCOPE_BY_HTTP_TAX_REQUIREMENT_SCOPE } from '../data/grpcTaxRequirementScopeByHttpTaxRequirementScope.js';
import { findHttpEnumValue } from './findHttpEnumValue.js';
import { requireAnsweredField } from './requireAnsweredField.js';

function buildHttpTaxRequirementStep(
  step: TaxRequirementStep,
): HttpTaxRequirementStep {
  return {
    actor: findHttpEnumValue(
      GRPC_TAX_REQUIREMENT_ACTOR_BY_HTTP_TAX_REQUIREMENT_ACTOR,
      step.actor,
    ),
    instructions: step.instructions ?? null,
    name: step.name,
  };
}

export function buildHttpTaxRequirement(
  answeredTaxRequirement: TaxRequirement | undefined,
): HttpTaxRequirement {
  const taxRequirement: TaxRequirement = requireAnsweredField(
    answeredTaxRequirement,
    'a tax requirement',
  );

  return {
    id: taxRequirement.id,
    name: taxRequirement.name,
    scope: findHttpEnumValue(
      GRPC_TAX_REQUIREMENT_SCOPE_BY_HTTP_TAX_REQUIREMENT_SCOPE,
      taxRequirement.scope,
    ),
    steps: taxRequirement.steps.map(buildHttpTaxRequirementStep),
    storeId: taxRequirement.storeId,
  };
}
