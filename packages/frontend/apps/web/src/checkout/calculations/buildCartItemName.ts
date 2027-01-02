import { type CartItem } from '@pimiento/backend-http';

/** A variant can have a title such as `M / Red`, which does not say what it is. */
export function buildCartItemName({
  productTitle,
  variantTitle,
}: CartItem): string {
  return variantTitle === productTitle
    ? productTitle
    : `${productTitle}, ${variantTitle}`;
}
