import {
  type TaxZoneArea,
  type TaxZonePostalCode,
  TaxZonePostalCodeType,
} from '@pimiento/backend-tax-application';
import { type TaxZoneArea as TaxZoneAreaMessage } from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { TAX_ZONE_AREA_EFFECT_MESSAGES } from '../data/taxZoneAreaEffectMessages.js';

function readTaxZonePostalCode(
  postalCode: TaxZoneAreaMessage['postalCode'],
): TaxZonePostalCode | null {
  switch (postalCode?.$case) {
    case 'postalCodeExact':
      return {
        type: TaxZonePostalCodeType.exact,
        value: postalCode.postalCodeExact,
      };
    case 'postalCodePrefix':
      return {
        type: TaxZonePostalCodeType.prefix,
        value: postalCode.postalCodePrefix,
      };
    case 'postalCodeRange':
      return {
        from: postalCode.postalCodeRange.from,
        to: postalCode.postalCodeRange.to,
        type: TaxZonePostalCodeType.range,
      };
    case undefined:
      return null;
  }
}

export function readTaxZoneArea(message: TaxZoneAreaMessage): TaxZoneArea {
  return {
    city: message.city ?? null,
    countryCode: message.countryCode,
    effect: readEnumMessage(TAX_ZONE_AREA_EFFECT_MESSAGES, message.effect),
    postalCode: readTaxZonePostalCode(message.postalCode),
    provinceCode: message.provinceCode ?? null,
  };
}
