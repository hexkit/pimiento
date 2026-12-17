const isOAuthProviderErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isOAuthProviderError',
);

export class OAuthProviderError extends Error {
  public readonly [isOAuthProviderErrorSymbol]: true;

  constructor(message: string, cause?: unknown) {
    super(message, { cause });
    this[isOAuthProviderErrorSymbol] = true;
    this.name = 'OAuthProviderError';
  }

  public static is(value: unknown): value is OAuthProviderError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isOAuthProviderErrorSymbol in value &&
      value[isOAuthProviderErrorSymbol] === true
    );
  }
}
