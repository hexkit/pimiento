import { type CartAddress } from '@pimiento/backend-http';

import { findCountryName } from '../../common/calculations/findCountryName.ts';
import { findRegionName } from '../../common/calculations/findRegionName.ts';

export function listAddressLines({
  address1,
  address2,
  city,
  company,
  countryCode,
  firstName,
  lastName,
  phone,
  postalCode,
  provinceCode,
}: CartAddress): string[] {
  const regionName: string | null =
    provinceCode === null ? null : findRegionName(countryCode, provinceCode);

  return [
    `${firstName} ${lastName}`,
    company,
    address1,
    address2,
    postalCode === null ? city : `${postalCode} ${city}`,
    regionName,
    findCountryName(countryCode),
    phone,
  ].filter((line: string | null): line is string => line !== null);
}
