const isUserFindQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isUserFindQueryInvalidError',
);

export class UserFindQueryInvalidError extends Error {
  public readonly [isUserFindQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User find query is invalid', { cause });
    this[isUserFindQueryInvalidErrorSymbol] = true;
    this.name = 'UserFindQueryInvalidError';
  }

  public static is(value: unknown): value is UserFindQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isUserFindQueryInvalidErrorSymbol in value &&
      value[isUserFindQueryInvalidErrorSymbol] === true
    );
  }
}
