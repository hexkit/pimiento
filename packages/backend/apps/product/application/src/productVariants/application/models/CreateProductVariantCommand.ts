import { type ProductVariantToCreate } from './ProductVariantToCreate.js';

export interface CreateProductVariantCommand extends ProductVariantToCreate {
  id: string;
}
