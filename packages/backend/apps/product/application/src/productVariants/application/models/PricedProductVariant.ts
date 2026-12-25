import { type ProductAttributes } from '../../../products/domain/models/ProductAttributes.js';
import { type ProductVariantOptionValue } from '../../domain/models/ProductVariantOptionValue.js';

export interface PricedProductVariant extends ProductAttributes {
  barcode: string | null;
  ean: string | null;
  id: string;
  imageIds: readonly string[];
  optionValues: readonly ProductVariantOptionValue[];
  priceSetId: string;
  productId: string;
  rank: number;
  sku: string | null;
  storeId: string;
  thumbnail: string | null;
  title: string;
  upc: string | null;
}
