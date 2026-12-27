import { type TaxRequirementToCreate } from '@pimiento/backend-tax-application';
import { type CreateTaxRequirement } from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { TAX_REQUIREMENT_SCOPE_MESSAGES } from '../data/taxRequirementScopeMessages.js';
import { readTaxRequirementStep } from './readTaxRequirementStep.js';

export function readTaxRequirementToCreate(
  message: CreateTaxRequirement,
): TaxRequirementToCreate {
  return {
    name: message.name,
    scope: readEnumMessage(TAX_REQUIREMENT_SCOPE_MESSAGES, message.scope),
    steps: message.steps.map(readTaxRequirementStep),
  };
}
