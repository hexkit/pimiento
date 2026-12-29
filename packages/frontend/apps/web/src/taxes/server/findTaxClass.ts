import 'server-only';

import { type TaxClass, type TaxClassPage } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchTaxClasses } from './taxClassHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findTaxClass(
  accessToken: string,
  storeId: string,
  taxClassId: string,
): Promise<HttpApiResult<TaxClass | undefined>> {
  const result: HttpApiResult<TaxClassPage> = await searchTaxClasses(
    accessToken,
    storeId,
    { ids: [taxClassId], page: FIRST_PAGE, pageSize: SINGLE_ITEM_PAGE_SIZE },
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items[0] }
    : result;
}
