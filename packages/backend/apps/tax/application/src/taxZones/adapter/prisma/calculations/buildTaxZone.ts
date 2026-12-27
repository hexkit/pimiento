import { type TaxZoneArea as PrismaTaxZoneArea } from '../../../../generated/prisma/client.js';
import { type TaxZone } from '../../../domain/models/TaxZone.js';
import { type TaxZoneArea } from '../../../domain/models/TaxZoneArea.js';
import { TaxZoneAreaEffect } from '../../../domain/models/TaxZoneAreaEffect.js';
import { type TaxZonePostalCode } from '../../../domain/models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../../../domain/models/TaxZonePostalCodeType.js';
import { type PrismaTaxZoneWithAreas } from '../models/PrismaTaxZoneWithAreas.js';

function buildPostalCode(area: PrismaTaxZoneArea): TaxZonePostalCode | null {
  if (area.postal_code_type === null || area.postal_code === null) {
    return null;
  }

  const type: TaxZonePostalCodeType =
    TaxZonePostalCodeType[area.postal_code_type];

  return type === TaxZonePostalCodeType.range
    ? {
        from: area.postal_code,
        to: area.postal_code_to ?? area.postal_code,
        type,
      }
    : {
        type,
        value: area.postal_code,
      };
}

export function buildTaxZone(taxZone: PrismaTaxZoneWithAreas): TaxZone {
  return {
    areas: taxZone.areas.map((area: PrismaTaxZoneArea): TaxZoneArea => ({
      city: area.city,
      countryCode: area.country_code,
      effect: TaxZoneAreaEffect[area.effect],
      postalCode: buildPostalCode(area),
      provinceCode: area.province_code,
    })),
    createdAt: taxZone.created_at,
    id: taxZone.id,
    name: taxZone.name,
    storeId: taxZone.store_id,
    updatedAt: taxZone.updated_at,
  };
}
