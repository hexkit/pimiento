'use server';

import {
  type ProductCategory,
  type ProductCategoryPage,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { buildParentCategoryChoice } from '../calculations/buildParentCategoryChoice.ts';
import { buildProductCategoryNameFilter } from '../calculations/buildProductCategoryNameFilter.ts';
import {
  type ParentCategoryChoice,
  type ParentCategoryChoicePage,
} from '../models/ParentCategoryChoice.ts';
import { PRODUCT_RELATION_PAGE_SIZE } from '../models/productAdministrationLimits.ts';
import { searchProductCategories } from '../server/productCategoryHttpApi.ts';

export async function searchParentCategoriesByText(
  storeId: string,
  productCategoryId: string | undefined,
  text: string | undefined,
  page: number,
): Promise<HttpApiResult<ParentCategoryChoicePage>> {
  const result: HttpApiResult<ProductCategoryPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductCategoryPage>> =>
      searchProductCategories(accessToken, storeId, {
        page,
        pageSize: PRODUCT_RELATION_PAGE_SIZE,
        ...buildProductCategoryNameFilter(text),
      }),
  );

  return result.isSuccess
    ? {
        isSuccess: true,
        value: {
          ...result.value,
          items: result.value.items.map(
            (candidate: ProductCategory): ParentCategoryChoice =>
              buildParentCategoryChoice(candidate, productCategoryId),
          ),
        },
      }
    : result;
}
