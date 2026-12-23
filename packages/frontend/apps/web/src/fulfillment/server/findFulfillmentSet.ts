import 'server-only';

import {
  type FulfillmentSet,
  type FulfillmentSetPage,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchFulfillmentSets } from './fulfillmentSetHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findFulfillmentSet(
  accessToken: string,
  storeId: string,
  fulfillmentSetId: string,
): Promise<HttpApiResult<FulfillmentSet>> {
  const result: HttpApiResult<FulfillmentSetPage> = await searchFulfillmentSets(
    accessToken,
    storeId,
    {
      ids: [fulfillmentSetId],
      page: FIRST_PAGE,
      pageSize: SINGLE_ITEM_PAGE_SIZE,
    },
  );

  if (!result.isSuccess) {
    return result;
  }

  const [fulfillmentSet]: FulfillmentSet[] = result.value.items;

  return fulfillmentSet === undefined
    ? { code: 'fulfillment-set-not-found', isSuccess: false }
    : { isSuccess: true, value: fulfillmentSet };
}
