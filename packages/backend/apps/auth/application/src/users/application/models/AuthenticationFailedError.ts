const isAuthenticationFailedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isAuthenticationFailedError',
);

export class AuthenticationFailedError extends Error {
  public readonly [isAuthenticationFailedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Authentication failed', { cause });
    this[isAuthenticationFailedErrorSymbol] = true;
    this.name = 'AuthenticationFailedError';
  }

  public static is(value: unknown): value is AuthenticationFailedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isAuthenticationFailedErrorSymbol in value &&
      value[isAuthenticationFailedErrorSymbol] === true
    );
  }
}
