const isOAuthIssuerAlreadyLinkedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isOAuthIssuerAlreadyLinkedError',
);

export class OAuthIssuerAlreadyLinkedError extends Error {
  public readonly [isOAuthIssuerAlreadyLinkedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User already has an identity at that OAuth issuer', { cause });
    this[isOAuthIssuerAlreadyLinkedErrorSymbol] = true;
    this.name = 'OAuthIssuerAlreadyLinkedError';
  }

  public static is(value: unknown): value is OAuthIssuerAlreadyLinkedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isOAuthIssuerAlreadyLinkedErrorSymbol in value &&
      value[isOAuthIssuerAlreadyLinkedErrorSymbol] === true
    );
  }
}
