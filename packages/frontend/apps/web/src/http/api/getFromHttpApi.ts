import { type HttpApiResult } from '../models/HttpApiResult.ts';
import { readHttpApiResult } from './readHttpApiResult.ts';

export async function getFromHttpApi<TValue>(
  httpApiUrl: string,
  path: string,
  headers: Readonly<Record<string, string>> = {},
): Promise<HttpApiResult<TValue>> {
  return readHttpApiResult<TValue>(
    fetch(`${httpApiUrl}${path}`, {
      cache: 'no-store',
      headers,
      method: 'GET',
    }),
  );
}
