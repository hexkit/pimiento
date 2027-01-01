import { type CartAddress } from '@pimiento/backend-cart-application';
import { type CartAddress as CartAddressMessage } from '@pimiento/backend-cart-grpc';

export function buildCartAddress(address: CartAddressMessage): CartAddress {
  return {
    address1: address.address1,
    address2: address.address2 ?? null,
    city: address.city,
    company: address.company ?? null,
    countryCode: address.countryCode,
    firstName: address.firstName,
    lastName: address.lastName,
    phone: address.phone ?? null,
    postalCode: address.postalCode ?? null,
    provinceCode: address.provinceCode ?? null,
  };
}
