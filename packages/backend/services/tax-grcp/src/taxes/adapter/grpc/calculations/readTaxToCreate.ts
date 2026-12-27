import { type TaxToCreate } from '@pimiento/backend-tax-application';
import { type CreateTax } from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { requireField } from '../../../../messages/adapter/grpc/calculations/requireField.js';
import { TAX_PLACE_MESSAGES } from '../../../../taxConditions/adapter/grpc/data/taxPlaceMessages.js';
import { TAX_EFFECT_MESSAGES } from '../data/taxEffectMessages.js';
import { TAX_SCOPE_MESSAGES } from '../data/taxScopeMessages.js';
import { readTaxRelation } from './readTaxRelation.js';
import { readTaxRounding } from './readTaxRounding.js';

export function readTaxToCreate(message: CreateTax): TaxToCreate {
  return {
    effect: readEnumMessage(TAX_EFFECT_MESSAGES, message.effect),
    isNeverIncluded: message.neverIncluded,
    name: message.name,
    place: readEnumMessage(TAX_PLACE_MESSAGES, message.place),
    relations: message.relations.map(readTaxRelation),
    rounding: readTaxRounding(requireField(message.rounding)),
    scope: readEnumMessage(TAX_SCOPE_MESSAGES, message.scope),
    taxZoneId: message.taxZoneId,
  };
}
