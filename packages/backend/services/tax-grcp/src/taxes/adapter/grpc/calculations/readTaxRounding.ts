import { type TaxRounding } from '@pimiento/backend-tax-application';
import { type TaxRounding as TaxRoundingMessage } from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { TAX_ROUNDING_LEVEL_MESSAGES } from '../data/taxRoundingLevelMessages.js';
import { TAX_ROUNDING_MODE_MESSAGES } from '../data/taxRoundingModeMessages.js';

export function readTaxRounding(message: TaxRoundingMessage): TaxRounding {
  return {
    level: readEnumMessage(TAX_ROUNDING_LEVEL_MESSAGES, message.level),
    mode: readEnumMessage(TAX_ROUNDING_MODE_MESSAGES, message.mode),
  };
}
