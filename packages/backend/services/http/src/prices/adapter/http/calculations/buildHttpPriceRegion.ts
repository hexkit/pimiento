import { type PriceRegion as HttpPriceRegion } from '@pimiento/backend-http';
import { type PriceRegion } from '@pimiento/backend-price-currency-grpc';

export function buildHttpPriceRegion(
  priceRegion: PriceRegion | undefined,
  countryCodes: readonly string[],
): HttpPriceRegion {
  if (priceRegion === undefined) {
    throw new Error('The price region service answered without a price region');
  }

  return {
    countryCodes: [...countryCodes].sort(),
    currencyCode: priceRegion.currencyCode,
    id: priceRegion.id,
    name: priceRegion.name,
    pricesIncludeTax: priceRegion.pricesIncludeTax,
    storeId: priceRegion.storeId,
  };
}
