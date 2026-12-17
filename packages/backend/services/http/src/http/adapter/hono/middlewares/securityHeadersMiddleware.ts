import { type Context, type MiddlewareHandler, type Next } from 'hono';

export const securityHeadersMiddleware: MiddlewareHandler = async (
  context: Context,
  next: Next,
): Promise<void> => {
  await next();

  context.header('cache-control', 'no-store');
  context.header('x-content-type-options', 'nosniff');
};
