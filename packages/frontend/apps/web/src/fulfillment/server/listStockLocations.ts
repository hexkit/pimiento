import 'server-only';

import {
  type StockLocation,
  type StockLocationPage,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { searchStockLocations } from './stockLocationHttpApi.ts';

export async function listStockLocations(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<StockLocation[]>> {
  return readEveryHttpApiPage(
    async (
      page: number,
      pageSize: number,
    ): Promise<HttpApiResult<StockLocationPage>> =>
      searchStockLocations(accessToken, storeId, { page, pageSize }),
  );
}
