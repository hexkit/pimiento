import 'server-only';

import { notFound } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { StoreAdministrationUnavailableError } from '../models/StoreAdministrationUnavailableError.ts';

export function readStoreAdministrationResult<TValue>(
  result: HttpApiResult<TValue>,
): TValue {
  if (result.isSuccess) {
    return result.value;
  }

  if (result.code === 'forbidden' || result.code === 'store-not-found') {
    notFound();
  }

  throw new StoreAdministrationUnavailableError(result.code);
}
