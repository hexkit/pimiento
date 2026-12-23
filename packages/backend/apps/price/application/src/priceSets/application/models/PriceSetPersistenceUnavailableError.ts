const isPriceSetPersistenceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isPriceSetPersistenceUnavailableError',
);

export class PriceSetPersistenceUnavailableError extends Error {
  public readonly [isPriceSetPersistenceUnavailableErrorSymbol]: true;

  constructor(cause: unknown) {
    super('Price set persistence is unavailable', { cause });
    this[isPriceSetPersistenceUnavailableErrorSymbol] = true;
    this.name = 'PriceSetPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is PriceSetPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceSetPersistenceUnavailableErrorSymbol in value &&
      value[isPriceSetPersistenceUnavailableErrorSymbol] === true
    );
  }
}
