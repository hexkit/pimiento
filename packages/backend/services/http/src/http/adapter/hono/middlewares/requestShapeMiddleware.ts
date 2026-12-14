import { type Context, type MiddlewareHandler, type Next } from 'hono';

import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';
import { isJsonMediaType } from '../calculations/isJsonMediaType.js';

async function isJsonBody(context: Context): Promise<boolean> {
  try {
    await context.req.json();

    return true;
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return false;
    }

    throw error;
  }
}

export const requestShapeMiddleware: MiddlewareHandler = async (
  context: Context,
  next: Next,
): Promise<Response | undefined> => {
  if (!isJsonMediaType(context.req.header('content-type'))) {
    return buildProblemResponse(context, 'unsupported-media-type');
  }

  if (new URL(context.req.url).search !== '') {
    return buildProblemResponse(context, 'invalid-request');
  }

  if (!(await isJsonBody(context))) {
    return buildProblemResponse(context, 'invalid-request');
  }

  await next();

  return undefined;
};
