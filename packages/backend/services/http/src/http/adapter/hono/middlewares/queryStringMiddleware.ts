import { type Context, type MiddlewareHandler, type Next } from 'hono';

import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';

export const queryStringMiddleware: MiddlewareHandler = async (
  context: Context,
  next: Next,
): Promise<Response | undefined> => {
  if (new URL(context.req.url).search !== '') {
    return buildProblemResponse(context, 'invalid-request');
  }

  await next();

  return undefined;
};
