import {
  type TaxZone as HttpTaxZone,
  type TaxZoneArea as HttpTaxZoneArea,
  type TaxZonePostalCode,
} from '@pimiento/backend-http';
import { type TaxZone, type TaxZoneArea } from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_ZONE_AREA_EFFECT_BY_HTTP_TAX_ZONE_AREA_EFFECT } from '../data/grpcTaxZoneAreaEffectByHttpTaxZoneAreaEffect.js';
import { findHttpEnumValue } from './findHttpEnumValue.js';
import { requireAnsweredField } from './requireAnsweredField.js';

function buildHttpTaxZonePostalCode(
  postalCode: NonNullable<TaxZoneArea['postalCode']>,
): TaxZonePostalCode {
  switch (postalCode.$case) {
    case 'postalCodeExact':
      return { type: 'exact', value: postalCode.postalCodeExact };
    case 'postalCodePrefix':
      return { type: 'prefix', value: postalCode.postalCodePrefix };
    case 'postalCodeRange':
      return {
        from: postalCode.postalCodeRange.from,
        to: postalCode.postalCodeRange.to,
        type: 'range',
      };
  }
}

function buildHttpTaxZoneArea(area: TaxZoneArea): HttpTaxZoneArea {
  return {
    city: area.city ?? null,
    countryCode: area.countryCode,
    effect: findHttpEnumValue(
      GRPC_TAX_ZONE_AREA_EFFECT_BY_HTTP_TAX_ZONE_AREA_EFFECT,
      area.effect,
    ),
    postalCode:
      area.postalCode === undefined
        ? null
        : buildHttpTaxZonePostalCode(area.postalCode),
    provinceCode: area.provinceCode ?? null,
  };
}

export function buildHttpTaxZone(
  answeredTaxZone: TaxZone | undefined,
): HttpTaxZone {
  const taxZone: TaxZone = requireAnsweredField(answeredTaxZone, 'a tax zone');

  return {
    areas: taxZone.areas.map(buildHttpTaxZoneArea),
    id: taxZone.id,
    name: taxZone.name,
    storeId: taxZone.storeId,
  };
}
