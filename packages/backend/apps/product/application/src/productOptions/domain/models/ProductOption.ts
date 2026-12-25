import { type ProductOptionValue } from './ProductOptionValue.js';

export interface ProductOption {
  createdAt: Date;
  id: string;
  isExclusive: boolean;
  storeId: string;
  title: string;
  updatedAt: Date;
  values: ProductOptionValue[];
}
