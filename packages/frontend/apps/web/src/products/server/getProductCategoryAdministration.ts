import 'server-only';

import {
  type ProductCategoryPage,
  type TaxClass,
} from '@pimiento/backend-http';

import { combineHttpApiResults } from '../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { listTaxClasses } from '../../taxes/server/listTaxClasses.ts';
import { buildProductCategoryNameFilter } from '../calculations/buildProductCategoryNameFilter.ts';
import { PRODUCT_CATEGORY_PAGE_SIZE } from '../models/productAdministrationLimits.ts';
import { type ProductCategoryAdministration } from '../models/ProductCategoryAdministration.ts';
import { type ProductCategoryListFilter } from '../models/ProductCategoryListFilter.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';

type ProductCategoryAdministrationValues = [ProductCategoryPage, TaxClass[]];

export async function getProductCategoryAdministration(
  accessToken: string,
  storeId: string,
  page: number,
  { parentCategoryId, searchText }: ProductCategoryListFilter,
): Promise<HttpApiResult<ProductCategoryAdministration>> {
  const result: HttpApiResult<ProductCategoryAdministrationValues> =
    combineHttpApiResults<ProductCategoryAdministrationValues>(
      await Promise.all([
        searchProductCategories(accessToken, storeId, {
          page,
          pageSize: PRODUCT_CATEGORY_PAGE_SIZE,
          ...(parentCategoryId === undefined
            ? {}
            : { parentCategoryIds: [parentCategoryId] }),
          ...buildProductCategoryNameFilter(searchText),
        }),
        listTaxClasses(accessToken, storeId),
      ]),
    );

  if (!result.isSuccess) {
    return result;
  }

  const [categoryPage, taxClasses]: ProductCategoryAdministrationValues =
    result.value;

  return { isSuccess: true, value: { categoryPage, taxClasses } };
}
