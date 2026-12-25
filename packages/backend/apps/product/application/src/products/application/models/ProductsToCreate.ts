import { type ProductToCreate } from './ProductToCreate.js';

export interface ProductsToCreate {
  products: readonly ProductToCreate[];
  storeId: string;
}
