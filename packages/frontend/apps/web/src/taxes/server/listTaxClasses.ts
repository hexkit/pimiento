import 'server-only';

import { type TaxClass } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { searchTaxClasses } from './taxClassHttpApi.ts';

export async function listTaxClasses(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<TaxClass[]>> {
  return readEveryHttpApiPage(async (page: number, pageSize: number) =>
    searchTaxClasses(accessToken, storeId, { page, pageSize }),
  );
}
