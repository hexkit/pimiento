import { type StockLocationAddress } from '@pimiento/backend-fulfillment-grpc';
import { type StockLocationAddressCreation } from '@pimiento/backend-http';

export function buildGrpcStockLocationAddress(
  address: StockLocationAddressCreation,
): StockLocationAddress {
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
