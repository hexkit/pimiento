import { type CartAddress } from '@pimiento/backend-cart-application';
import { type CartAddress as CartAddressMessage } from '@pimiento/backend-cart-grpc';

export function buildCartAddressMessage(
  address: CartAddress | null,
): CartAddressMessage | undefined {
  return address === null
    ? undefined
    : {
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
