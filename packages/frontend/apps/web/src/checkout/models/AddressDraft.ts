import { type CartAddress } from '@pimiento/backend-http';

export interface AddressDraft {
  address: CartAddress;
  /** The shopper said so, and did not just forget it. */
  hasNoPostalCode: boolean;
}
