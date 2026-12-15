import 'server-only';

import { headers } from 'next/headers';

import { resolveShopperAddress } from '../calculations/resolveShopperAddress.ts';
import { type HttpApiForwarding } from '../models/HttpApiForwarding.ts';
import { ShopperAddressUnknownError } from '../models/ShopperAddressUnknownError.ts';

export async function buildHttpApiForwardingHeaders(
  httpApiForwarding: HttpApiForwarding | undefined,
): Promise<Readonly<Record<string, string>>> {
  if (httpApiForwarding === undefined) {
    return {};
  }

  const shopperAddress: string | undefined = resolveShopperAddress(
    (await headers()).get('x-forwarded-for'),
    httpApiForwarding.trustProxyHops,
  );

  if (shopperAddress === undefined) {
    throw new ShopperAddressUnknownError();
  }

  return {
    'Pimiento-Client-Address': shopperAddress,
    'Pimiento-Forwarding-Secret': httpApiForwarding.secret,
  };
}
