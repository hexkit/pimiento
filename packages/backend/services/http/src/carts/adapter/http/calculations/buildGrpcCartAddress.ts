import { type CartAddress } from '@pimiento/backend-cart-grpc';
import { type CartAddressCreation } from '@pimiento/backend-http';

export function buildGrpcCartAddress(
  address: CartAddressCreation,
): CartAddress {
  return {
    address1: address.address1,
    address2: address.address2 ?? undefined,
    city: address.city,
    company: address.company ?? undefined,
    countryCode: address.countryCode,
    firstName: address.firstName,
    lastName: address.lastName,
    phone: address.phone ?? undefined,
    postalCode: address.postalCode ?? undefined,
    provinceCode: address.provinceCode ?? undefined,
  };
}
