const isUserEntityRefPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-cart-application/isUserEntityRefPersistenceUnavailableError',
  );

export class UserEntityRefPersistenceUnavailableError extends Error {
  public readonly [isUserEntityRefPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User entity reference persistence is unavailable', { cause });
    this[isUserEntityRefPersistenceUnavailableErrorSymbol] = true;
    this.name = 'UserEntityRefPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is UserEntityRefPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isUserEntityRefPersistenceUnavailableErrorSymbol in value &&
      value[isUserEntityRefPersistenceUnavailableErrorSymbol] === true
    );
  }
}
