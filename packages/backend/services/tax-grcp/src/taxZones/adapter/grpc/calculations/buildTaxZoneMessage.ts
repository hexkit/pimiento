import {
  type TaxZone,
  type TaxZoneArea,
  type TaxZonePostalCode,
  TaxZonePostalCodeType,
} from '@pimiento/backend-tax-application';
import {
  type TaxZoneArea as TaxZoneAreaMessage,
  type TaxZone as TaxZoneMessage,
} from '@pimiento/backend-tax-grpc';

import { TAX_ZONE_AREA_EFFECT_MESSAGES } from '../data/taxZoneAreaEffectMessages.js';

function buildPostalCodeMessage(
  postalCode: TaxZonePostalCode,
): NonNullable<TaxZoneAreaMessage['postalCode']> {
  switch (postalCode.type) {
    case TaxZonePostalCodeType.exact:
      return { $case: 'postalCodeExact', postalCodeExact: postalCode.value };
    case TaxZonePostalCodeType.prefix:
      return { $case: 'postalCodePrefix', postalCodePrefix: postalCode.value };
    case TaxZonePostalCodeType.range:
      return {
        $case: 'postalCodeRange',
        postalCodeRange: { from: postalCode.from, to: postalCode.to },
      };
  }
}

function buildTaxZoneAreaMessage(area: TaxZoneArea): TaxZoneAreaMessage {
  return {
    city: area.city ?? undefined,
    countryCode: area.countryCode,
    effect: TAX_ZONE_AREA_EFFECT_MESSAGES[area.effect],
    postalCode:
      area.postalCode === null
        ? undefined
        : buildPostalCodeMessage(area.postalCode),
    provinceCode: area.provinceCode ?? undefined,
  };
}

export function buildTaxZoneMessage(taxZone: TaxZone): TaxZoneMessage {
  return {
    areas: taxZone.areas.map(buildTaxZoneAreaMessage),
    createdAt: taxZone.createdAt,
    id: taxZone.id,
    name: taxZone.name,
    storeId: taxZone.storeId,
    updatedAt: taxZone.updatedAt,
  };
}
