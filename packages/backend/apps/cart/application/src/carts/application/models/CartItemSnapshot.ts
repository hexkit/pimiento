export interface CartItemSnapshot {
  readonly id: string;
  readonly productId: string;
  readonly productTitle: string;
  readonly productVariantId: string;
  readonly quantity: number;
  readonly thumbnail: string | null;
  readonly variantTitle: string;
}
