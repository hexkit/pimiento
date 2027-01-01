import { type CartAddress } from '@pimiento/backend-cart-application';
import { type NullableCartAddress } from '@pimiento/backend-cart-grpc';

import { buildCartAddress } from './buildCartAddress.js';

/** Unset keeps the address, and one without a value clears it. */
export function buildCartAddressChange(
  address: NullableCartAddress | undefined,
): CartAddress | null | undefined {
  if (address === undefined) {
    return undefined;
  }

  return address.value === undefined ? null : buildCartAddress(address.value);
}
