const BEARER_AUTHORIZATION_PATTERN: RegExp = /^Bearer (?<token>.*)$/i;

export function readBearerToken(authorization: string | undefined): string {
  return (
    BEARER_AUTHORIZATION_PATTERN.exec(authorization ?? '')?.groups?.['token'] ??
    ''
  );
}
