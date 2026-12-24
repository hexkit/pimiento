const isPriceRegionPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-price-application/isPriceRegionPersistenceUnavailableError',
  );

export class PriceRegionPersistenceUnavailableError extends Error {
  public readonly [isPriceRegionPersistenceUnavailableErrorSymbol]: true;

  constructor(cause: unknown) {
    super('Price region persistence is unavailable', { cause });
    this[isPriceRegionPersistenceUnavailableErrorSymbol] = true;
    this.name = 'PriceRegionPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is PriceRegionPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceRegionPersistenceUnavailableErrorSymbol in value &&
      value[isPriceRegionPersistenceUnavailableErrorSymbol] === true
    );
  }
}
