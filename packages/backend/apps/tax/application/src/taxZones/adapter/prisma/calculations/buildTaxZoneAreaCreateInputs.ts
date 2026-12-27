import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxZoneArea } from '../../../domain/models/TaxZoneArea.js';
import { type TaxZonePostalCode } from '../../../domain/models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../../../domain/models/TaxZonePostalCodeType.js';

function buildPostalCodeColumns(
  postalCode: TaxZonePostalCode | null,
): Pick<
  Prisma.TaxZoneAreaCreateManyInput,
  'postal_code' | 'postal_code_to' | 'postal_code_type'
> {
  if (postalCode === null) {
    return {};
  }

  return postalCode.type === TaxZonePostalCodeType.range
    ? {
        postal_code: postalCode.from,
        postal_code_to: postalCode.to,
        postal_code_type: postalCode.type,
      }
    : { postal_code: postalCode.value, postal_code_type: postalCode.type };
}

export function buildTaxZoneAreaCreateInputs(
  storeId: string,
  taxZoneId: string,
  areas: readonly TaxZoneArea[],
): Prisma.TaxZoneAreaCreateManyInput[] {
  return areas.map(
    (
      area: TaxZoneArea,
      position: number,
    ): Prisma.TaxZoneAreaCreateManyInput => ({
      ...buildPostalCodeColumns(area.postalCode),
      city: area.city,
      country_code: area.countryCode,
      effect: area.effect,
      position,
      province_code: area.provinceCode,
      store_id: storeId,
      tax_zone_id: taxZoneId,
    }),
  );
}
