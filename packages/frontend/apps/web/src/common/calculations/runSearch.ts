import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';

export async function runSearch<TValue>(
  search: () => Promise<HttpApiResult<TValue>>,
): Promise<HttpApiResult<TValue>> {
  try {
    return await search();
  } catch (_error: unknown) {
    return { code: 'unreachable', isSuccess: false };
  }
}
