import 'server-only';

import {
  type StoreCountry,
  type StoreCountryPage,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';

export async function listStoreCountries(
  storeId: string,
): Promise<HttpApiResult<StoreCountry[]>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return readEveryHttpApiPage(async (page: number, pageSize: number) =>
    getFromHttpApi<StoreCountryPage>(
      httpApiUrl,
      `/v1/stores/${encodeURIComponent(storeId)}/countries?page=${page.toString()}&pageSize=${pageSize.toString()}`,
    ),
  );
}
