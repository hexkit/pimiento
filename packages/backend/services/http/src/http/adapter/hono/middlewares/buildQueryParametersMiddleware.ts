import { type Context, type MiddlewareHandler, type Next } from 'hono';

import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';

export function buildQueryParametersMiddleware(
  singleNames: readonly string[],
  explodedNames: readonly string[] = [],
): MiddlewareHandler {
  const singleNameSet: ReadonlySet<string> = new Set(singleNames);
  const explodedNameSet: ReadonlySet<string> = new Set(explodedNames);

  return async (
    context: Context,
    next: Next,
  ): Promise<Response | undefined> => {
    const names: string[] = [...new URL(context.req.url).searchParams.keys()];
    const singleNamesSent: string[] = names.filter((name: string): boolean =>
      singleNameSet.has(name),
    );
    const isEachNameAllowed: boolean = names.every(
      (name: string): boolean =>
        singleNameSet.has(name) || explodedNameSet.has(name),
    );
    const isEachSingleNameSentOnce: boolean =
      new Set(singleNamesSent).size === singleNamesSent.length;

    if (!isEachNameAllowed || !isEachSingleNameSentOnce) {
      return buildProblemResponse(context, 'invalid-request');
    }

    await next();

    return undefined;
  };
}
