import { type MoneyAmount } from './MoneyAmount.js';

export interface CartItem {
  readonly id: string;
  readonly productId: string;
  readonly productTitle: string;
  readonly productVariantId: string;
  readonly quantity: number;
  /** Kept once the cart is completed. */
  readonly shippingProfileId: string | null;
  /** Kept once the cart is completed, if the product variant has one. */
  readonly sku: string | null;
  readonly thumbnail: string | null;
  /** Kept once the cart is completed. */
  readonly unitPrice: MoneyAmount | null;
  readonly variantTitle: string;
}
