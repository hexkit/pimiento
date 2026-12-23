import { type HttpApiResult } from '../models/HttpApiResult.ts';
import { readHttpApiResult } from './readHttpApiResult.ts';

const JSON_CONTENT_TYPE: string = 'application/json';

export async function patchToHttpApi<TValue = undefined>(
  httpApiUrl: string,
  path: string,
  body: object,
  headers: Readonly<Record<string, string>> = {},
): Promise<HttpApiResult<TValue>> {
  return readHttpApiResult<TValue>(
    fetch(`${httpApiUrl}${path}`, {
      body: JSON.stringify(body),
      cache: 'no-store',
      headers: { ...headers, 'content-type': JSON_CONTENT_TYPE },
      method: 'PATCH',
    }),
  );
}
