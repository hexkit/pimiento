import { readProblemCode } from '../calculations/readProblemCode.ts';
import { type HttpApiResult } from '../models/HttpApiResult.ts';

const JSON_CONTENT_TYPE: string = 'application/json';
const NO_CONTENT_STATUS: number = 204;
const ACCEPTED_STATUS: number = 202;

export async function postToHttpApi<TValue = undefined>(
  httpApiUrl: string,
  path: string,
  body: object,
  headers: Readonly<Record<string, string>> = {},
): Promise<HttpApiResult<TValue>> {
  let response: Response;

  try {
    response = await fetch(`${httpApiUrl}${path}`, {
      body: JSON.stringify(body),
      cache: 'no-store',
      headers: { ...headers, 'Content-Type': JSON_CONTENT_TYPE },
      method: 'POST',
    });
  } catch (_error: unknown) {
    return { code: 'unreachable', isSuccess: false };
  }

  if (!response.ok) {
    return {
      code: readProblemCode(await readJson(response)),
      isSuccess: false,
    };
  }

  if (
    response.status === NO_CONTENT_STATUS ||
    response.status === ACCEPTED_STATUS
  ) {
    return { isSuccess: true, value: undefined as TValue };
  }

  return { isSuccess: true, value: (await readJson(response)) as TValue };
}

async function readJson(response: Response): Promise<unknown> {
  try {
    const body: unknown = await response.json();

    return body;
  } catch (_error: unknown) {
    return undefined;
  }
}
