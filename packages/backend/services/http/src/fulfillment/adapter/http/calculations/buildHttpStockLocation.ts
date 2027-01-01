import { type StockLocation } from '@pimiento/backend-fulfillment-grpc';
import { type StockLocation as HttpStockLocation } from '@pimiento/backend-http';

export function buildHttpStockLocation(
  stockLocation: StockLocation | undefined,
): HttpStockLocation {
  if (stockLocation?.address === undefined) {
    throw new Error(
      'The stock location service answered without a stock location, or without its address',
    );
  }

  return {
    address: {
      address1: stockLocation.address.address1,
      address2: stockLocation.address.address2 ?? null,
      city: stockLocation.address.city ?? null,
      company: stockLocation.address.company ?? null,
      countryCode: stockLocation.address.countryCode,
      phone: stockLocation.address.phone ?? null,
      postalCode: stockLocation.address.postalCode ?? null,
      provinceCode: stockLocation.address.provinceCode ?? null,
    },
    id: stockLocation.id,
    name: stockLocation.name,
    storeId: stockLocation.storeId,
  };
}
