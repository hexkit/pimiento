import { type ProductTermKind } from '../models/ProductTerm.ts';

export const productTermPagePaths: Readonly<Record<ProductTermKind, string>> = {
  tag: '/admin/stores/[storeId]/products/tags',
  type: '/admin/stores/[storeId]/products/types',
};
