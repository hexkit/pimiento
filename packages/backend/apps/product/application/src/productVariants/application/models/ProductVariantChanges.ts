import { type ProductVariantFields } from '../../domain/models/ProductVariantFields.js';
import { type ProductVariantOptionValue } from '../../domain/models/ProductVariantOptionValue.js';

export interface ProductVariantChanges extends ProductVariantFields {
  id: string;
  optionValues: readonly ProductVariantOptionValue[] | undefined;
  productId: string;
  storeId: string;
}
