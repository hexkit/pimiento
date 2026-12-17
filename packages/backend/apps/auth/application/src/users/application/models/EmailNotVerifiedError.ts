const isEmailNotVerifiedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isEmailNotVerifiedError',
);

export class EmailNotVerifiedError extends Error {
  public readonly [isEmailNotVerifiedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Email is not verified', { cause });
    this[isEmailNotVerifiedErrorSymbol] = true;
    this.name = 'EmailNotVerifiedError';
  }

  public static is(value: unknown): value is EmailNotVerifiedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isEmailNotVerifiedErrorSymbol in value &&
      value[isEmailNotVerifiedErrorSymbol] === true
    );
  }
}
