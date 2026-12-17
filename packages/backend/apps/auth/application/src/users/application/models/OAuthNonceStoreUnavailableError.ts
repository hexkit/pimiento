const isOAuthNonceStoreUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isOAuthNonceStoreUnavailableError',
);

export class OAuthNonceStoreUnavailableError extends Error {
  public readonly [isOAuthNonceStoreUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('OAuth nonce store is unavailable', { cause });
    this[isOAuthNonceStoreUnavailableErrorSymbol] = true;
    this.name = 'OAuthNonceStoreUnavailableError';
  }

  public static is(value: unknown): value is OAuthNonceStoreUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isOAuthNonceStoreUnavailableErrorSymbol in value &&
      value[isOAuthNonceStoreUnavailableErrorSymbol] === true
    );
  }
}
