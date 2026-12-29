import { type EffectiveTaxClass } from '../models/EffectiveTaxClass.js';
import { type ProductCategory } from '../models/ProductCategory.js';
import { splitMpath } from './splitMpath.js';

function getDepth(productCategory: ProductCategory): number {
  return splitMpath(productCategory.mpath).length;
}

/**
 * Takes the categories to look at with all their ancestors, in the order categories are listed in.
 * Between tax classes set at the same depth, the first category listed wins.
 */
export function findEffectiveTaxClass(
  listedProductCategories: readonly ProductCategory[],
): EffectiveTaxClass | null {
  let effectiveTaxClass: EffectiveTaxClass | null = null;
  let effectiveDepth: number = 0;

  for (const productCategory of listedProductCategories) {
    const depth: number = getDepth(productCategory);

    if (productCategory.taxClassId !== null && depth > effectiveDepth) {
      effectiveDepth = depth;
      effectiveTaxClass = {
        productCategoryId: productCategory.id,
        taxClassId: productCategory.taxClassId,
      };
    }
  }

  return effectiveTaxClass;
}
