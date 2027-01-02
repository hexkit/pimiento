import { type StockLocationAddress } from '@pimiento/backend-http';

import { findCountryName } from '../../common/calculations/findCountryName.ts';
import { findRegionName } from '../../common/calculations/findRegionName.ts';

export function describeStockLocationAddress({
  address1,
  address2,
  city,
  countryCode,
  postalCode,
  provinceCode,
}: StockLocationAddress): string {
  const locality: string = joinPresent([postalCode, city], ' ');
  const region: string | null =
    provinceCode === null ? null : findRegionName(countryCode, provinceCode);

  return joinPresent(
    [address1, address2, locality, region, findCountryName(countryCode)],
    ', ',
  );
}

function joinPresent(
  parts: readonly (string | null)[],
  separator: string,
): string {
  return parts
    .filter((part: string | null): boolean => part !== null && part !== '')
    .join(separator);
}
