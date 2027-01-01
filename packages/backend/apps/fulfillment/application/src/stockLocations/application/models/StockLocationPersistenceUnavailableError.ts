const isStockLocationPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-fulfillment-application/isStockLocationPersistenceUnavailableError',
  );

export class StockLocationPersistenceUnavailableError extends Error {
  public readonly [isStockLocationPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Stock location persistence is unavailable', { cause });
    this[isStockLocationPersistenceUnavailableErrorSymbol] = true;
    this.name = 'StockLocationPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is StockLocationPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStockLocationPersistenceUnavailableErrorSymbol in value &&
      value[isStockLocationPersistenceUnavailableErrorSymbol] === true
    );
  }
}
