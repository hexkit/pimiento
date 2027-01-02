import { type CartItem, type CartShippingOption } from '@pimiento/backend-http';

/** The items that one shipping method sends. */
export interface DeliveryGroup {
  items: CartItem[];
  options: CartShippingOption[];
  shippingProfileId: string;
  /** Undefined when the cart has none, or one that no longer fits. */
  storedOptionId: string | undefined;
}
