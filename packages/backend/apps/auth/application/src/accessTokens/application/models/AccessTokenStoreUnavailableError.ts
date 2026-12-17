const isAccessTokenStoreUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isAccessTokenStoreUnavailableError',
);

export class AccessTokenStoreUnavailableError extends Error {
  public readonly [isAccessTokenStoreUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Access token store is unavailable', { cause });
    this[isAccessTokenStoreUnavailableErrorSymbol] = true;
    this.name = 'AccessTokenStoreUnavailableError';
  }

  public static is(value: unknown): value is AccessTokenStoreUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isAccessTokenStoreUnavailableErrorSymbol in value &&
      value[isAccessTokenStoreUnavailableErrorSymbol] === true
    );
  }
}
