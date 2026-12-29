import 'server-only';

import { type TaxRule } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { searchTaxRules } from './taxRuleHttpApi.ts';

export async function listTaxRules(
  accessToken: string,
  storeId: string,
  taxId: string,
): Promise<HttpApiResult<TaxRule[]>> {
  return readEveryHttpApiPage(async (page: number, pageSize: number) =>
    searchTaxRules(accessToken, storeId, taxId, { page, pageSize }),
  );
}
