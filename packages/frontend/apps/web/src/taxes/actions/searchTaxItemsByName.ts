'use server';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { searchTaxItems } from '../server/taxItemHttpApi.ts';

const FIRST_PAGE: number = 1;

export async function searchTaxItemsByName(
  storeId: string,
  kind: TaxItemKind,
  nameLike: string,
): Promise<HttpApiResult<TaxItem[]>> {
  const result: HttpApiResult<TaxItemPage<TaxItem>> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxItemPage<TaxItem>>> =>
      searchTaxItems(accessToken, storeId, kind, {
        nameLike,
        page: FIRST_PAGE,
        pageSize: LIVE_SEARCH_RESULT_COUNT,
      }),
  );

  return result.isSuccess
    ? {
        isSuccess: true,
        value: result.value.items.map(({ id, name }: TaxItem): TaxItem => ({
          id,
          name,
        })),
      }
    : result;
}
