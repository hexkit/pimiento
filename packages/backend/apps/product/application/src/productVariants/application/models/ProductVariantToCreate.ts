import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';
import { type ProductAttributes } from '../../../products/domain/models/ProductAttributes.js';

export interface ProductVariantToCreate extends ProductAttributes {
  barcode: string | null;
  ean: string | null;
  imageIds: readonly string[];
  optionValueIds: readonly string[];
  priceSet: PriceSetToCreate;
  rank: number;
  sku: string | null;
  thumbnail: string | null;
  title: string;
  upc: string | null;
}
