import { smallestRegionOptionsByCountry } from '../../common/data/smallestRegionOptionsByCountry.ts';
import { type AddressDraft } from '../models/AddressDraft.ts';
import { type AddressGap } from '../models/AddressGap.ts';
import { type AddressKind } from '../models/AddressKind.ts';

export function findAddressGap(
  kind: AddressKind,
  {
    address: { countryCode, postalCode, provinceCode },
    hasNoPostalCode,
  }: AddressDraft,
): AddressGap | undefined {
  if (countryCode === '') {
    return `${kind}-country-missing`;
  }

  if (
    provinceCode === null &&
    smallestRegionOptionsByCountry.has(countryCode)
  ) {
    return `${kind}-region-missing`;
  }

  return postalCode === null && !hasNoPostalCode
    ? `${kind}-postal-code-missing`
    : undefined;
}
