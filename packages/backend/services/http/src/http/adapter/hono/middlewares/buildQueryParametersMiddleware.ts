import { type Context, type MiddlewareHandler, type Next } from 'hono';

import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';

export function buildQueryParametersMiddleware(
  allowedNames: readonly string[],
): MiddlewareHandler {
  const allowedNameSet: ReadonlySet<string> = new Set(allowedNames);

  return async (
    context: Context,
    next: Next,
  ): Promise<Response | undefined> => {
    const names: string[] = [...new URL(context.req.url).searchParams.keys()];
    const isEachNameAllowedOnce: boolean =
      new Set(names).size === names.length &&
      names.every((name: string): boolean => allowedNameSet.has(name));

    if (!isEachNameAllowedOnce) {
      return buildProblemResponse(context, 'invalid-request');
    }

    await next();

    return undefined;
  };
}
