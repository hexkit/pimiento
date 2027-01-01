const isCartPersistenceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartPersistenceUnavailableError',
);

export class CartPersistenceUnavailableError extends Error {
  public readonly [isCartPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Cart persistence is unavailable', { cause });
    this[isCartPersistenceUnavailableErrorSymbol] = true;
    this.name = 'CartPersistenceUnavailableError';
  }

  public static is(value: unknown): value is CartPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartPersistenceUnavailableErrorSymbol in value &&
      value[isCartPersistenceUnavailableErrorSymbol] === true
    );
  }
}
