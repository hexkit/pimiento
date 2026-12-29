import {
  type TaxZoneAreaCreation,
  type TaxZonePostalCode,
} from '@pimiento/backend-http';
import { type TaxZoneArea } from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_ZONE_AREA_EFFECT_BY_HTTP_TAX_ZONE_AREA_EFFECT } from '../data/grpcTaxZoneAreaEffectByHttpTaxZoneAreaEffect.js';

function buildPostalCodeValue(
  postalCode: TaxZonePostalCode,
): NonNullable<TaxZoneArea['postalCode']> {
  switch (postalCode.type) {
    case 'exact':
      return { $case: 'postalCodeExact', postalCodeExact: postalCode.value };
    case 'prefix':
      return { $case: 'postalCodePrefix', postalCodePrefix: postalCode.value };
    case 'range':
      return {
        $case: 'postalCodeRange',
        postalCodeRange: { from: postalCode.from, to: postalCode.to },
      };
  }
}

export function buildGrpcTaxZoneArea(area: TaxZoneAreaCreation): TaxZoneArea {
  return {
    city: area.city ?? undefined,
    countryCode: area.countryCode,
    effect: GRPC_TAX_ZONE_AREA_EFFECT_BY_HTTP_TAX_ZONE_AREA_EFFECT[area.effect],
    postalCode:
      area.postalCode === undefined || area.postalCode === null
        ? undefined
        : buildPostalCodeValue(area.postalCode),
    provinceCode: area.provinceCode ?? undefined,
  };
}
