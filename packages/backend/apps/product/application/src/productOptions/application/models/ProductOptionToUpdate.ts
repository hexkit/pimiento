import { type ProductOptionValueToSet } from './ProductOptionValueToSet.js';

export interface ProductOptionToUpdate {
  id: string;
  storeId: string;
  title: string | undefined;
  values: readonly ProductOptionValueToSet[] | undefined;
}
