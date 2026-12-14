import { getConnInfo } from '@hono/node-server/conninfo';
import { type Context, type MiddlewareHandler, type Next } from 'hono';

import { resolveClientAddress } from '../calculations/resolveClientAddress.js';

declare module 'hono' {
  interface ContextVariableMap {
    clientAddress: string;
  }
}

export function buildClientAddressMiddleware(
  trustProxyHops: number,
): MiddlewareHandler {
  return async (context: Context, next: Next): Promise<void> => {
    const connectionAddress: string | undefined =
      getConnInfo(context).remote.address;

    if (connectionAddress === undefined) {
      throw new Error('The connection address is unknown');
    }

    context.set(
      'clientAddress',
      resolveClientAddress(
        connectionAddress,
        context.req.header('x-forwarded-for'),
        trustProxyHops,
      ),
    );

    await next();
  };
}
