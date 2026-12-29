import 'server-only';

import {
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { type TaxItemTypes } from '../models/TaxItemTypes.ts';
import { searchTaxItems } from './taxItemHttpApi.ts';

const FIRST_PAGE: number = 1;
const NOT_FOUND_CODES: Readonly<Record<TaxItemKind, HttpApiFailureCode>> = {
  tax: 'tax-not-found',
  taxRequirement: 'tax-requirement-not-found',
  taxZone: 'tax-zone-not-found',
};
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findTaxItem<TKind extends TaxItemKind>(
  accessToken: string,
  storeId: string,
  kind: TKind,
  id: string,
): Promise<HttpApiResult<TaxItemTypes[TKind]['item']>> {
  const result: HttpApiResult<TaxItemPage<TaxItemTypes[TKind]['item']>> =
    await searchTaxItems(accessToken, storeId, kind, {
      ids: [id],
      page: FIRST_PAGE,
      pageSize: SINGLE_ITEM_PAGE_SIZE,
    });

  if (!result.isSuccess) {
    return result;
  }

  const [item]: TaxItemTypes[TKind]['item'][] = result.value.items;

  return item === undefined
    ? { code: NOT_FOUND_CODES[kind], isSuccess: false }
    : { isSuccess: true, value: item };
}
