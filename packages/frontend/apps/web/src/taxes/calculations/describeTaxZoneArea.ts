import {
  type TaxZoneArea,
  type TaxZonePostalCode,
} from '@pimiento/backend-http';

import { findCountryName } from '../../fulfillment/calculations/findCountryName.ts';
import { findRegionName } from '../../fulfillment/calculations/findRegionName.ts';

function describePostalCode(postalCode: TaxZonePostalCode): string {
  switch (postalCode.type) {
    case 'exact':
      return postalCode.value;
    case 'prefix':
      return `${postalCode.value}…`;
    case 'range':
      return `${postalCode.from} to ${postalCode.to}`;
  }
}

export function describeTaxZoneArea({
  city,
  countryCode,
  postalCode,
  provinceCode,
}: TaxZoneArea): string {
  return [
    postalCode === null ? null : describePostalCode(postalCode),
    city,
    provinceCode === null ? null : findRegionName(countryCode, provinceCode),
    findCountryName(countryCode),
  ]
    .filter((part: string | null): part is string => part !== null)
    .join(', ');
}
