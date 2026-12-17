const isEmailAlreadyVerifiedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isEmailAlreadyVerifiedError',
);

export class EmailAlreadyVerifiedError extends Error {
  public readonly [isEmailAlreadyVerifiedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Email is already verified', { cause });
    this[isEmailAlreadyVerifiedErrorSymbol] = true;
    this.name = 'EmailAlreadyVerifiedError';
  }

  public static is(value: unknown): value is EmailAlreadyVerifiedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isEmailAlreadyVerifiedErrorSymbol in value &&
      value[isEmailAlreadyVerifiedErrorSymbol] === true
    );
  }
}
