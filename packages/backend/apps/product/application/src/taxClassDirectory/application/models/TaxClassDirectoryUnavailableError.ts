const isTaxClassDirectoryUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isTaxClassDirectoryUnavailableError',
);

export class TaxClassDirectoryUnavailableError extends Error {
  public readonly [isTaxClassDirectoryUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax class directory is unavailable', { cause });
    this[isTaxClassDirectoryUnavailableErrorSymbol] = true;
    this.name = 'TaxClassDirectoryUnavailableError';
  }

  public static is(value: unknown): value is TaxClassDirectoryUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxClassDirectoryUnavailableErrorSymbol in value &&
      value[isTaxClassDirectoryUnavailableErrorSymbol] === true
    );
  }
}
