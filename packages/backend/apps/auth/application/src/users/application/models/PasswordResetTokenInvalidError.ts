const isPasswordResetTokenInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isPasswordResetTokenInvalidError',
);

export class PasswordResetTokenInvalidError extends Error {
  public readonly [isPasswordResetTokenInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Password reset token is invalid', { cause });
    this[isPasswordResetTokenInvalidErrorSymbol] = true;
    this.name = 'PasswordResetTokenInvalidError';
  }

  public static is(value: unknown): value is PasswordResetTokenInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPasswordResetTokenInvalidErrorSymbol in value &&
      value[isPasswordResetTokenInvalidErrorSymbol] === true
    );
  }
}
