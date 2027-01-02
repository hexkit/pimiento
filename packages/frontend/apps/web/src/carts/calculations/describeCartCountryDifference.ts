import { findCountryName } from '../../common/calculations/findCountryName.ts';

export function describeCartCountryDifference(
  cartCountryCode: string,
  countryCode: string,
): string {
  return `Your cart in this store is for ${findCountryName(cartCountryCode)}, and you chose at the prices of ${findCountryName(countryCode)}.`;
}
