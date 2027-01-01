import { type StockLocationAddress } from '@pimiento/backend-fulfillment-application';
import { type StockLocationAddress as StockLocationAddressMessage } from '@pimiento/backend-fulfillment-grpc';

export function buildStockLocationAddressMessage(
  address: StockLocationAddress,
): StockLocationAddressMessage {
  return {
    address1: address.address1,
    address2: address.address2 ?? undefined,
    city: address.city ?? undefined,
    company: address.company ?? undefined,
    countryCode: address.countryCode,
    phone: address.phone ?? undefined,
    postalCode: address.postalCode ?? undefined,
    provinceCode: address.provinceCode ?? undefined,
  };
}
