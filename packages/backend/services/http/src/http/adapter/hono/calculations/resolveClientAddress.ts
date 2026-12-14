const FORWARDED_FOR_SEPARATOR: string = ',';

export function resolveClientAddress(
  connectionAddress: string,
  forwardedFor: string | undefined,
  trustProxyHops: number,
): string {
  if (trustProxyHops === 0) {
    return connectionAddress;
  }

  const forwardedChain: string[] = [
    ...(forwardedFor ?? '')
      .split(FORWARDED_FOR_SEPARATOR)
      .map((entry: string): string => entry.trim())
      .filter((entry: string): boolean => entry !== ''),
    connectionAddress,
  ];

  const clientIndex: number = Math.max(
    0,
    forwardedChain.length - 1 - trustProxyHops,
  );

  return forwardedChain[clientIndex] ?? connectionAddress;
}
