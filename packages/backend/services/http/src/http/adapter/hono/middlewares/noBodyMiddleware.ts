import { type Context, type MiddlewareHandler, type Next } from 'hono';

import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';

const EMPTY_CONTENT_LENGTH: number = 0;

function hasBody(headers: Headers): boolean {
  const contentLength: string | null = headers.get('content-length');

  return (
    headers.has('transfer-encoding') ||
    (contentLength !== null && Number(contentLength) !== EMPTY_CONTENT_LENGTH)
  );
}

export const noBodyMiddleware: MiddlewareHandler = async (
  context: Context,
  next: Next,
): Promise<Response | undefined> => {
  if (hasBody(context.req.raw.headers)) {
    return buildProblemResponse(context, 'invalid-request');
  }

  await next();

  return undefined;
};
