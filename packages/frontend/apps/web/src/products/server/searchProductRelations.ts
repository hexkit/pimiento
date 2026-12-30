import 'server-only';

import {
  type ProductCategory,
  type ProductCategoryPage,
} from '@pimiento/backend-http';

import { isPartialSearchText } from '../../common/calculations/isPartialSearchText.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildProductCategoryNameFilter } from '../calculations/buildProductCategoryNameFilter.ts';
import { buildProductCategoryPath } from '../calculations/buildProductCategoryPath.ts';
import {
  type ProductRelation,
  type ProductRelationKind,
  type ProductRelationPage,
} from '../models/ProductRelation.ts';
import { type ProductRelationSearchCriteria } from '../models/ProductRelationSearchCriteria.ts';
import {
  type ProductTerm,
  type ProductTermPage,
} from '../models/ProductTerm.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';
import { searchProductTerms } from './productTermHttpApi.ts';

export async function searchProductRelations(
  accessToken: string,
  storeId: string,
  kind: ProductRelationKind,
  criteria: ProductRelationSearchCriteria,
): Promise<HttpApiResult<ProductRelationPage>> {
  return kind === 'category'
    ? searchCategories(accessToken, storeId, criteria)
    : searchTags(accessToken, storeId, criteria);
}

async function searchCategories(
  accessToken: string,
  storeId: string,
  { page, pageSize, productId, text }: ProductRelationSearchCriteria,
): Promise<HttpApiResult<ProductRelationPage>> {
  const result: HttpApiResult<ProductCategoryPage> =
    await searchProductCategories(accessToken, storeId, {
      page,
      pageSize,
      ...(productId === undefined ? {} : { productIds: [productId] }),
      ...buildProductCategoryNameFilter(text),
    });

  return result.isSuccess
    ? {
        isSuccess: true,
        value: {
          ...result.value,
          items: result.value.items.map(
            (category: ProductCategory): ProductRelation => ({
              id: category.id,
              label: buildProductCategoryPath(category),
            }),
          ),
        },
      }
    : result;
}

async function searchTags(
  accessToken: string,
  storeId: string,
  { page, pageSize, productId, text }: ProductRelationSearchCriteria,
): Promise<HttpApiResult<ProductRelationPage>> {
  const result: HttpApiResult<ProductTermPage> = await searchProductTerms(
    accessToken,
    storeId,
    'tag',
    {
      page,
      pageSize,
      ...(productId === undefined ? {} : { productIds: [productId] }),
      ...(text === undefined
        ? {}
        : isPartialSearchText(text)
          ? { valueLike: text }
          : { value: text }),
    },
  );

  return result.isSuccess
    ? {
        isSuccess: true,
        value: {
          ...result.value,
          items: result.value.items.map(
            ({ id, value }: ProductTerm): ProductRelation => ({
              id,
              label: value,
            }),
          ),
        },
      }
    : result;
}
