import { type ClassifiedProductCategory } from './ClassifiedProductCategory.js';
import { type ProductCategoryAncestor } from './ProductCategoryAncestor.js';

export interface ProductCategoryWithAncestors extends ClassifiedProductCategory {
  /** From the root category to the parent. */
  ancestors: ProductCategoryAncestor[];
}
