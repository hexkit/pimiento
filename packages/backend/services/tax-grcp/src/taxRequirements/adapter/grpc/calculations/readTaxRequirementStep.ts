import { type TaxRequirementStep } from '@pimiento/backend-tax-application';
import { type TaxRequirementStep as TaxRequirementStepMessage } from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { TAX_REQUIREMENT_ACTOR_MESSAGES } from '../data/taxRequirementActorMessages.js';

export function readTaxRequirementStep(
  message: TaxRequirementStepMessage,
): TaxRequirementStep {
  return {
    actor: readEnumMessage(TAX_REQUIREMENT_ACTOR_MESSAGES, message.actor),
    instructions: message.instructions ?? null,
    name: message.name,
  };
}
