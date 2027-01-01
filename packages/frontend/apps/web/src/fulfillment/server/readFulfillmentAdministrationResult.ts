import 'server-only';

import { notFound } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readStoreAdministrationResult } from '../../stores/server/readStoreAdministrationResult.ts';

export function readFulfillmentAdministrationResult<TValue>(
  result: HttpApiResult<TValue>,
): TValue {
  if (
    !result.isSuccess &&
    (result.code === 'fulfillment-set-not-found' ||
      result.code === 'service-zone-not-found' ||
      result.code === 'shipping-profile-not-found' ||
      result.code === 'stock-location-not-found')
  ) {
    notFound();
  }

  return readStoreAdministrationResult(result);
}
