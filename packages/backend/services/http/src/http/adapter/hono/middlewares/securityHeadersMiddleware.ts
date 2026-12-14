import { type Context, type MiddlewareHandler, type Next } from 'hono';

export const securityHeadersMiddleware: MiddlewareHandler = async (
  context: Context,
  next: Next,
): Promise<void> => {
  await next();

  context.header('Cache-Control', 'no-store');
  context.header('X-Content-Type-Options', 'nosniff');
};
