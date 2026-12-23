const KEY_PREFIX: string = 'auth:access-token:';

export function buildAccessTokenKey(tokenHash: string): string {
  return `${KEY_PREFIX}${tokenHash}`;
}
