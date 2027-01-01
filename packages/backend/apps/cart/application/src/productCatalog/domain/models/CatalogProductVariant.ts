export interface CatalogProductVariant {
  readonly id: string;
  readonly priceSetId: string;
  readonly productId: string;
  readonly sku: string | null;
  readonly storeId: string;
  readonly thumbnail: string | null;
  readonly title: string;
}
