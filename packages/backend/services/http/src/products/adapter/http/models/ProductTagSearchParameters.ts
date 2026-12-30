import { type ProductValueSearchParameters } from './ProductValueSearchParameters.js';

export interface ProductTagSearchParameters extends ProductValueSearchParameters {
  productIds?: string | string[];
  value?: string;
}
