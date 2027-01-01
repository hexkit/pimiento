/** Adds up the entries of the same product variant, which the first one names. */
export function sumItemQuantities<
  TItem extends {
    readonly productVariantId: string;
    readonly quantity: number;
  },
>(items: readonly TItem[]): TItem[] {
  const itemByProductVariantId: Map<string, TItem> = new Map<string, TItem>();

  for (const item of items) {
    const productVariantId: string = item.productVariantId.toLowerCase();
    const previousItem: TItem | undefined =
      itemByProductVariantId.get(productVariantId);

    itemByProductVariantId.set(productVariantId, {
      ...(previousItem ?? item),
      productVariantId,
      quantity: (previousItem?.quantity ?? 0) + item.quantity,
    });
  }

  return [...itemByProductVariantId.values()];
}
