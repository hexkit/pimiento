import { isIP } from 'node:net';

import { getConnInfo } from '@hono/node-server/conninfo';
import { type Context, type MiddlewareHandler, type Next } from 'hono';

import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';
import { isForwardingSecret } from '../calculations/isForwardingSecret.js';
import { resolveClientAddress } from '../calculations/resolveClientAddress.js';

declare module 'hono' {
  interface ContextVariableMap {
    clientAddress: string;
  }
}

const CLIENT_ADDRESS_HEADER: string = 'pimiento-client-address';
const FORWARDING_SECRET_HEADER: string = 'pimiento-forwarding-secret';
const NOT_AN_IP_ADDRESS: number = 0;

export function buildClientAddressMiddleware(
  trustProxyHops: number,
  forwardingSecrets: readonly string[],
): MiddlewareHandler {
  return async (
    context: Context,
    next: Next,
  ): Promise<Response | undefined> => {
    const forwardedClientAddress: string | undefined = context.req.header(
      CLIENT_ADDRESS_HEADER,
    );

    if (forwardedClientAddress === undefined) {
      context.set('clientAddress', readClientAddress(context, trustProxyHops));
    } else if (
      isTrustedForwarding(
        forwardingSecrets,
        context.req.header(FORWARDING_SECRET_HEADER),
        forwardedClientAddress,
      )
    ) {
      context.set('clientAddress', forwardedClientAddress);
    } else {
      return buildProblemResponse(context, 'invalid-request');
    }

    await next();

    return undefined;
  };
}

function isTrustedForwarding(
  forwardingSecrets: readonly string[],
  receivedForwardingSecret: string | undefined,
  forwardedClientAddress: string,
): boolean {
  const secretMatches: boolean[] = forwardingSecrets.map(
    (forwardingSecret: string): boolean =>
      isForwardingSecret(forwardingSecret, receivedForwardingSecret ?? ''),
  );

  return (
    secretMatches.includes(true) &&
    isIP(forwardedClientAddress) !== NOT_AN_IP_ADDRESS
  );
}

function readClientAddress(context: Context, trustProxyHops: number): string {
  const connectionAddress: string | undefined =
    getConnInfo(context).remote.address;

  if (connectionAddress === undefined) {
    throw new Error('The connection address is unknown');
  }

  return resolveClientAddress(
    connectionAddress,
    context.req.header('x-forwarded-for'),
    trustProxyHops,
  );
}
