const isUserEmailAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isUserEmailAlreadyUsedError',
);

export class UserEmailAlreadyUsedError extends Error {
  public readonly [isUserEmailAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User email is already used', { cause });
    this[isUserEmailAlreadyUsedErrorSymbol] = true;
    this.name = 'UserEmailAlreadyUsedError';
  }

  public static is(value: unknown): value is UserEmailAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isUserEmailAlreadyUsedErrorSymbol in value &&
      value[isUserEmailAlreadyUsedErrorSymbol] === true
    );
  }
}
