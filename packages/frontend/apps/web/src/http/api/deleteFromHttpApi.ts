import { type HttpApiResult } from '../models/HttpApiResult.ts';
import { readHttpApiResult } from './readHttpApiResult.ts';

export async function deleteFromHttpApi(
  httpApiUrl: string,
  path: string,
  headers: Readonly<Record<string, string>> = {},
): Promise<HttpApiResult<undefined>> {
  return readHttpApiResult<undefined>(
    fetch(`${httpApiUrl}${path}`, {
      cache: 'no-store',
      headers,
      method: 'DELETE',
    }),
  );
}
