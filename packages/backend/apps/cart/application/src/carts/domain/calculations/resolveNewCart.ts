import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type Cart } from '../models/Cart.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { resolveCart } from './resolveCart.js';

export interface NewCart {
  readonly countryCode: string;
  readonly createdAt: Date;
  readonly currency: Currency | null;
  readonly id: string;
  readonly storeId: string;
  readonly userId: string;
}

/** An empty cart needs nothing but its currency, so no service is asked. */
export function resolveNewCart({
  countryCode,
  createdAt,
  currency,
  id,
  storeId,
  userId,
}: NewCart): ResolvedCart {
  const cart: Cart = {
    billingAddress: null,
    completedAt: null,
    countryCode,
    createdAt,
    currency: null,
    id,
    items: [],
    shippingAddress: null,
    shippingMethods: [],
    storeId,
    updatedAt: createdAt,
    userId,
    version: 0,
  };

  return resolveCart(cart, {
    catalogItems: { productById: new Map(), productVariantById: new Map() },
    coveringServiceZoneIds: new Set(),
    currency,
    pricesByPriceSetId: new Map(),
    shippingOptionById: new Map(),
  });
}
