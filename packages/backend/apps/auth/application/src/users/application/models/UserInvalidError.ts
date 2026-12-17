const isUserInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isUserInvalidError',
);

export class UserInvalidError extends Error {
  public readonly [isUserInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User is invalid', { cause });
    this[isUserInvalidErrorSymbol] = true;
    this.name = 'UserInvalidError';
  }

  public static is(value: unknown): value is UserInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isUserInvalidErrorSymbol in value &&
      value[isUserInvalidErrorSymbol] === true
    );
  }
}
