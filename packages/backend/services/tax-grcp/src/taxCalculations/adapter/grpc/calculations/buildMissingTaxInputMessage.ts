import {
  type MissingTaxInput,
  UnknownTaxFactType,
} from '@pimiento/backend-tax-application';
import { type MissingTaxInput as MissingTaxInputMessage } from '@pimiento/backend-tax-grpc';

import { TAX_ATTRIBUTE_SUBJECT_MESSAGES } from '../../../../taxConditions/adapter/grpc/data/taxAttributeSubjectMessages.js';
import { TAX_PLACE_MESSAGES } from '../../../../taxConditions/adapter/grpc/data/taxPlaceMessages.js';
import { TAX_ADDRESS_FIELD_MESSAGES } from '../../../../taxZones/adapter/grpc/data/taxAddressFieldMessages.js';

function buildInputValue(
  missingInput: MissingTaxInput,
): NonNullable<MissingTaxInputMessage['input']> {
  switch (missingInput.type) {
    case UnknownTaxFactType.addressField:
      return {
        $case: 'addressField',
        addressField: {
          field: TAX_ADDRESS_FIELD_MESSAGES[missingInput.field],
          place: TAX_PLACE_MESSAGES[missingInput.place],
        },
      };
    case UnknownTaxFactType.attribute:
      return {
        $case: 'attribute',
        attribute: {
          key: missingInput.key,
          lineId: missingInput.lineId ?? undefined,
          subject: TAX_ATTRIBUTE_SUBJECT_MESSAGES[missingInput.subject],
        },
      };
    case UnknownTaxFactType.buyerKind:
      return { $case: 'buyerKind', buyerKind: {} };
    case UnknownTaxFactType.requirement:
      return {
        $case: 'requirement',
        requirement: {
          lineId: missingInput.lineId ?? undefined,
          taxRequirementId: missingInput.taxRequirementId,
        },
      };
  }
}

export function buildMissingTaxInputMessage(
  missingInput: MissingTaxInput,
): MissingTaxInputMessage {
  return { input: buildInputValue(missingInput) };
}
