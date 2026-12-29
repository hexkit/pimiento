const isTaxClassEntityRefPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isTaxClassEntityRefPersistenceUnavailableError',
  );

export class TaxClassEntityRefPersistenceUnavailableError extends Error {
  public readonly [isTaxClassEntityRefPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax class entity reference persistence is unavailable', {
      cause,
    });
    this[isTaxClassEntityRefPersistenceUnavailableErrorSymbol] = true;
    this.name = 'TaxClassEntityRefPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is TaxClassEntityRefPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxClassEntityRefPersistenceUnavailableErrorSymbol in value &&
      value[isTaxClassEntityRefPersistenceUnavailableErrorSymbol] === true
    );
  }
}
