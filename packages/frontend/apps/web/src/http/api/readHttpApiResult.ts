import { readProblemCode } from '../calculations/readProblemCode.ts';
import { type HttpApiResult } from '../models/HttpApiResult.ts';

const NO_CONTENT_STATUS: number = 204;
const ACCEPTED_STATUS: number = 202;

export async function readHttpApiResult<TValue>(
  pendingResponse: Promise<Response>,
): Promise<HttpApiResult<TValue>> {
  let response: Response;

  try {
    response = await pendingResponse;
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
