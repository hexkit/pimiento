const isTaxPersistenceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxPersistenceUnavailableError',
);

export class TaxPersistenceUnavailableError extends Error {
  public readonly [isTaxPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax persistence is unavailable', { cause });
    this[isTaxPersistenceUnavailableErrorSymbol] = true;
    this.name = 'TaxPersistenceUnavailableError';
  }

  public static is(value: unknown): value is TaxPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxPersistenceUnavailableErrorSymbol in value &&
      value[isTaxPersistenceUnavailableErrorSymbol] === true
    );
  }
}
