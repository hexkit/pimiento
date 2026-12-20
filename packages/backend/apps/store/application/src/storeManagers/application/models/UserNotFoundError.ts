const isUserNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isUserNotFoundError',
);

export class UserNotFoundError extends Error {
  public readonly [isUserNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User not found', { cause });
    this[isUserNotFoundErrorSymbol] = true;
    this.name = 'UserNotFoundError';
  }

  public static is(value: unknown): value is UserNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isUserNotFoundErrorSymbol in value &&
      value[isUserNotFoundErrorSymbol] === true
    );
  }
}
