const isOAuthKeySetRefreshStoreUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-auth-application/isOAuthKeySetRefreshStoreUnavailableError',
  );

export class OAuthKeySetRefreshStoreUnavailableError extends Error {
  public readonly [isOAuthKeySetRefreshStoreUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('OAuth key set refresh store is unavailable', { cause });
    this[isOAuthKeySetRefreshStoreUnavailableErrorSymbol] = true;
    this.name = 'OAuthKeySetRefreshStoreUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is OAuthKeySetRefreshStoreUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isOAuthKeySetRefreshStoreUnavailableErrorSymbol in value &&
      value[isOAuthKeySetRefreshStoreUnavailableErrorSymbol] === true
    );
  }
}
