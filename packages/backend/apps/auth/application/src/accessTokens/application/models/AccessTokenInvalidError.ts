const isAccessTokenInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isAccessTokenInvalidError',
);

export class AccessTokenInvalidError extends Error {
  public readonly [isAccessTokenInvalidErrorSymbol]: true;

  constructor() {
    super('Access token is invalid');
    this[isAccessTokenInvalidErrorSymbol] = true;
    this.name = 'AccessTokenInvalidError';
  }

  public static is(value: unknown): value is AccessTokenInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isAccessTokenInvalidErrorSymbol in value &&
      value[isAccessTokenInvalidErrorSymbol] === true
    );
  }
}
