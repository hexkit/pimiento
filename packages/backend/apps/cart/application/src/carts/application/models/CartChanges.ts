import { type CartAddress } from '../../domain/models/CartAddress.js';

export interface CartChanges {
  readonly billingAddress: CartAddress | null | undefined;
  readonly countryCode: string | undefined;
  readonly shippingAddress: CartAddress | null | undefined;
}
