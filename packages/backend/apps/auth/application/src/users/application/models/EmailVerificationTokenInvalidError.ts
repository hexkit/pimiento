const isEmailVerificationTokenInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isEmailVerificationTokenInvalidError',
);

export class EmailVerificationTokenInvalidError extends Error {
  public readonly [isEmailVerificationTokenInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Email verification token is invalid', { cause });
    this[isEmailVerificationTokenInvalidErrorSymbol] = true;
    this.name = 'EmailVerificationTokenInvalidError';
  }

  public static is(
    value: unknown,
  ): value is EmailVerificationTokenInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isEmailVerificationTokenInvalidErrorSymbol in value &&
      value[isEmailVerificationTokenInvalidErrorSymbol] === true
    );
  }
}
