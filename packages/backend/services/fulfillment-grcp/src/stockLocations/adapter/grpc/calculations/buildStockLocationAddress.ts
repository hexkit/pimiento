import { type StockLocationAddress } from '@pimiento/backend-fulfillment-application';
import { type StockLocationAddress as StockLocationAddressMessage } from '@pimiento/backend-fulfillment-grpc';

/** An unset address answers empty required fields, which the application refuses. */
export function buildStockLocationAddress(
  address: StockLocationAddressMessage | undefined,
): StockLocationAddress {
  return {
    address1: address?.address1 ?? '',
    address2: address?.address2 ?? null,
    city: address?.city ?? null,
    company: address?.company ?? null,
    countryCode: address?.countryCode ?? '',
    phone: address?.phone ?? null,
    postalCode: address?.postalCode ?? null,
    provinceCode: address?.provinceCode ?? null,
  };
}
