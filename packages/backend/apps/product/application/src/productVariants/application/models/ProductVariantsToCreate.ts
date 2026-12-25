import { type ProductVariantToCreate } from './ProductVariantToCreate.js';

export interface ProductVariantsToCreate {
  productId: string;
  productVariants: readonly ProductVariantToCreate[];
  storeId: string;
}
