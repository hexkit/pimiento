import { isPartialSearchText } from '../../common/calculations/isPartialSearchText.ts';
import { type ProductCategoryNameFilter } from '../models/ProductCategoryNameFilter.ts';

export function buildProductCategoryNameFilter(
  text: string | undefined,
): ProductCategoryNameFilter {
  if (text === undefined) {
    return {};
  }

  return isPartialSearchText(text) ? { nameLike: text } : { name: text };
}
