import { type CartAddressCreation } from '@pimiento/backend-http';

export function buildCartAddressCreation(
  countryCode: string,
  provinceCode: string,
): CartAddressCreation {
  return {
    address1: 'Calle Mayor 1',
    city: 'Capital',
    countryCode,
    firstName: 'Bob',
    lastName: 'Smith',
    postalCode: '28013',
    provinceCode,
  };
}
