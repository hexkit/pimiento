import 'server-only';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { type TaxItemTypes } from '../models/TaxItemTypes.ts';
import { searchTaxItems } from './taxItemHttpApi.ts';

export async function listTaxItems<TKind extends TaxItemKind>(
  accessToken: string,
  storeId: string,
  kind: TKind,
): Promise<HttpApiResult<TaxItemTypes[TKind]['item'][]>> {
  return readEveryHttpApiPage(async (page: number, pageSize: number) =>
    searchTaxItems(accessToken, storeId, kind, { page, pageSize }),
  );
}
