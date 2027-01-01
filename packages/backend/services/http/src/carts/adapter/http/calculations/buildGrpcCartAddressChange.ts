import { type NullableCartAddress } from '@pimiento/backend-cart-grpc';
import { type CartAddressCreation } from '@pimiento/backend-http';

import { buildGrpcCartAddress } from './buildGrpcCartAddress.js';

/** Missing keeps the address, and `null` clears it. */
export function buildGrpcCartAddressChange(
  address: CartAddressCreation | null | undefined,
): NullableCartAddress | undefined {
  if (address === undefined) {
    return undefined;
  }

  return address === null ? {} : { value: buildGrpcCartAddress(address) };
}
