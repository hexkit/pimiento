import { readSearchText } from '../../common/calculations/readSearchText.ts';
import { type ProductCategoryListFilter } from '../models/ProductCategoryListFilter.ts';

type SearchParameter = string | string[] | undefined;

interface ProductCategoryListParameters {
  parent?: SearchParameter;
  search?: SearchParameter;
}

function readText(parameter: SearchParameter): string | undefined {
  return typeof parameter === 'string' ? readSearchText(parameter) : undefined;
}

export function readProductCategoryListFilter({
  parent,
  search,
}: ProductCategoryListParameters): ProductCategoryListFilter {
  const searchText: string | undefined = readText(search);

  return {
    parentCategoryId: searchText === undefined ? readText(parent) : undefined,
    searchText,
  };
}
