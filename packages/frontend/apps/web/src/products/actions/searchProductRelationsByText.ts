'use server';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { PRODUCT_RELATION_PAGE_SIZE } from '../models/productAdministrationLimits.ts';
import {
  type ProductRelationKind,
  type ProductRelationPage,
} from '../models/ProductRelation.ts';
import { searchProductRelations } from '../server/searchProductRelations.ts';

export async function searchProductRelationsByText(
  storeId: string,
  kind: ProductRelationKind,
  text: string | undefined,
  page: number,
): Promise<HttpApiResult<ProductRelationPage>> {
  return runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductRelationPage>> =>
      searchProductRelations(accessToken, storeId, kind, {
        page,
        pageSize: PRODUCT_RELATION_PAGE_SIZE,
        ...(text === undefined ? {} : { text }),
      }),
  );
}
