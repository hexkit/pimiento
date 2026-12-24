import 'server-only';

import { type FulfillmentSet, type ServiceZone } from '@pimiento/backend-http';

import {
  type HttpApiFailure,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';
import { searchFulfillmentSets } from './fulfillmentSetHttpApi.ts';
import { searchServiceZones } from './serviceZoneHttpApi.ts';

export async function listServiceZoneChoices(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<ServiceZoneChoice[]>> {
  const fulfillmentSetsResult: HttpApiResult<FulfillmentSet[]> =
    await readEveryHttpApiPage(async (page: number, pageSize: number) =>
      searchFulfillmentSets(accessToken, storeId, { page, pageSize }),
    );

  if (!fulfillmentSetsResult.isSuccess) {
    return fulfillmentSetsResult;
  }

  const choicesResults: HttpApiResult<ServiceZoneChoice[]>[] =
    await Promise.all(
      fulfillmentSetsResult.value.map(
        async (
          fulfillmentSet: FulfillmentSet,
        ): Promise<HttpApiResult<ServiceZoneChoice[]>> =>
          listFulfillmentSetServiceZoneChoices(
            accessToken,
            storeId,
            fulfillmentSet,
          ),
      ),
    );
  const failure: HttpApiFailure | undefined = choicesResults.find(
    (result: HttpApiResult<ServiceZoneChoice[]>): result is HttpApiFailure =>
      !result.isSuccess,
  );

  if (failure !== undefined) {
    return failure;
  }

  return {
    isSuccess: true,
    value: choicesResults.flatMap(
      (result: HttpApiResult<ServiceZoneChoice[]>): ServiceZoneChoice[] =>
        result.isSuccess ? result.value : [],
    ),
  };
}

async function listFulfillmentSetServiceZoneChoices(
  accessToken: string,
  storeId: string,
  fulfillmentSet: FulfillmentSet,
): Promise<HttpApiResult<ServiceZoneChoice[]>> {
  const result: HttpApiResult<ServiceZone[]> = await readEveryHttpApiPage(
    async (page: number, pageSize: number) =>
      searchServiceZones(accessToken, storeId, fulfillmentSet.id, {
        page,
        pageSize,
      }),
  );

  if (!result.isSuccess) {
    const wasDeletedMeanwhile: boolean =
      result.code === 'fulfillment-set-not-found';

    return wasDeletedMeanwhile ? { isSuccess: true, value: [] } : result;
  }

  return {
    isSuccess: true,
    value: result.value.map((serviceZone: ServiceZone): ServiceZoneChoice => ({
      fulfillmentSetName: fulfillmentSet.name,
      id: serviceZone.id,
      name: serviceZone.name,
    })),
  };
}
