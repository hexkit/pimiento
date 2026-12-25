import { type ProductAttributesChanges } from '../../../products/domain/models/ProductAttributesChanges.js';

export interface ProductVariantFields extends ProductAttributesChanges {
  barcode: string | null | undefined;
  ean: string | null | undefined;
  imageIds: readonly string[] | undefined;
  rank: number | undefined;
  sku: string | null | undefined;
  thumbnail: string | null | undefined;
  title: string | undefined;
  upc: string | null | undefined;
}
