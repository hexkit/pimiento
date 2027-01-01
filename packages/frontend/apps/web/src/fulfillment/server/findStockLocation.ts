import 'server-only';

import {
  type StockLocation,
  type StockLocationPage,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchStockLocations } from './stockLocationHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findStockLocation(
  accessToken: string,
  storeId: string,
  stockLocationId: string,
): Promise<HttpApiResult<StockLocation>> {
  const result: HttpApiResult<StockLocationPage> = await searchStockLocations(
    accessToken,
    storeId,
    {
      ids: [stockLocationId],
      page: FIRST_PAGE,
      pageSize: SINGLE_ITEM_PAGE_SIZE,
    },
  );

  if (!result.isSuccess) {
    return result;
  }

  const [stockLocation]: StockLocation[] = result.value.items;

  return stockLocation === undefined
    ? { code: 'stock-location-not-found', isSuccess: false }
    : { isSuccess: true, value: stockLocation };
}
