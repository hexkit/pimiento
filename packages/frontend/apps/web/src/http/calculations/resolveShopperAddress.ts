import { isIP } from 'node:net';

const FORWARDED_FOR_SEPARATOR: string = ',';
const NOT_AN_IP_ADDRESS: number = 0;

export function resolveShopperAddress(
  forwardedFor: string | null,
  trustProxyHops: number,
): string | undefined {
  const shopperAddress: string | undefined = (forwardedFor ?? '')
    .split(FORWARDED_FOR_SEPARATOR)
    .map((entry: string): string => entry.trim())
    .filter((entry: string): boolean => entry !== '')
    .at(-trustProxyHops);

  return shopperAddress === undefined ||
    isIP(shopperAddress) === NOT_AN_IP_ADDRESS
    ? undefined
    : shopperAddress;
}
