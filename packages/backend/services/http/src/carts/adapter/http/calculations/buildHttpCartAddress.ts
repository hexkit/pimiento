import { type CartAddress } from '@pimiento/backend-cart-grpc';
import { type CartAddress as HttpCartAddress } from '@pimiento/backend-http';

export function buildHttpCartAddress(
  address: CartAddress | undefined,
): HttpCartAddress | null {
  if (address === undefined) {
    return null;
  }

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
