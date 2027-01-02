import { type PendingCartItem } from '../models/PendingCartItem.ts';

/** The last choice of a variant replaces the ones before it. */
export function keepPendingCartItem(
  items: readonly PendingCartItem[],
  keptItem: PendingCartItem,
): PendingCartItem[] {
  return [
    ...items.filter(
      ({ productVariantId }: PendingCartItem): boolean =>
        productVariantId !== keptItem.productVariantId,
    ),
    keptItem,
  ];
}
