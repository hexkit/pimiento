import 'server-only';

import { notFound } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readStoreAdministrationResult } from '../../stores/server/readStoreAdministrationResult.ts';

export function readTaxAdministrationResult<TValue>(
  result: HttpApiResult<TValue>,
): TValue {
  if (
    !result.isSuccess &&
    (result.code === 'tax-not-found' ||
      result.code === 'tax-requirement-not-found' ||
      result.code === 'tax-zone-not-found')
  ) {
    notFound();
  }

  return readStoreAdministrationResult(result);
}
