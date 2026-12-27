import { type TaxRelation } from '@pimiento/backend-tax-application';
import { type TaxRelation as TaxRelationMessage } from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { readTaxCondition } from '../../../../taxConditions/adapter/grpc/calculations/readTaxCondition.js';
import { TAX_RELATION_KIND_MESSAGES } from '../data/taxRelationKindMessages.js';

export function readTaxRelation(message: TaxRelationMessage): TaxRelation {
  return {
    conditions: message.conditions.map(readTaxCondition),
    kind: readEnumMessage(TAX_RELATION_KIND_MESSAGES, message.kind),
    relatedTaxId: message.relatedTaxId,
  };
}
