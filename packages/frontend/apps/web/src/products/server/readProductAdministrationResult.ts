import 'server-only';

import { notFound } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readStoreAdministrationResult } from '../../stores/server/readStoreAdministrationResult.ts';

export function readProductAdministrationResult<TValue>(
  result: HttpApiResult<TValue>,
): TValue {
  if (!result.isSuccess && result.code === 'product-not-found') {
    notFound();
  }

  return readStoreAdministrationResult(result);
}
