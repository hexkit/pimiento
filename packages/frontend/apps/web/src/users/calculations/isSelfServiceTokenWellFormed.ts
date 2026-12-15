const SELF_SERVICE_TOKEN_PATTERN: RegExp = /^[A-Za-z0-9_-]{43}$/;

export function isSelfServiceTokenWellFormed(
  token: string | string[] | undefined,
): token is string {
  return typeof token === 'string' && SELF_SERVICE_TOKEN_PATTERN.test(token);
}
