import { type TaxAddress } from '@pimiento/backend-tax-application';
import { type TaxAddress as TaxAddressMessage } from '@pimiento/backend-tax-grpc';

export function readTaxAddress(
  message: TaxAddressMessage | undefined,
): TaxAddress {
  return {
    city: message?.city ?? null,
    countryCode: message?.countryCode ?? null,
    postalCode: message?.postalCode ?? null,
    provinceCode: message?.provinceCode ?? null,
  };
}
