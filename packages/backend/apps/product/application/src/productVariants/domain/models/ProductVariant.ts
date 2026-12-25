import { type ProductAttributes } from '../../../products/domain/models/ProductAttributes.js';

export interface ProductVariant extends ProductAttributes {
  barcode: string | null;
  createdAt: Date;
  ean: string | null;
  id: string;
  imageIds: string[];
  optionValueIds: string[];
  priceSetId: string;
  productId: string;
  rank: number;
  sku: string | null;
  storeId: string;
  thumbnail: string | null;
  title: string;
  upc: string | null;
  updatedAt: Date;
}
