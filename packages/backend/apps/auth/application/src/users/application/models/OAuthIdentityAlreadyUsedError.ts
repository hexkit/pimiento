const isOAuthIdentityAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isOAuthIdentityAlreadyUsedError',
);

export class OAuthIdentityAlreadyUsedError extends Error {
  public readonly [isOAuthIdentityAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('OAuth identity is already used', { cause });
    this[isOAuthIdentityAlreadyUsedErrorSymbol] = true;
    this.name = 'OAuthIdentityAlreadyUsedError';
  }

  public static is(value: unknown): value is OAuthIdentityAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isOAuthIdentityAlreadyUsedErrorSymbol in value &&
      value[isOAuthIdentityAlreadyUsedErrorSymbol] === true
    );
  }
}
