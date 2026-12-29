const isTaxClassNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isTaxClassNotFoundError',
);

export class TaxClassNotFoundError extends Error {
  public readonly [isTaxClassNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax class not found', { cause });
    this[isTaxClassNotFoundErrorSymbol] = true;
    this.name = 'TaxClassNotFoundError';
  }

  public static is(value: unknown): value is TaxClassNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxClassNotFoundErrorSymbol in value &&
      value[isTaxClassNotFoundErrorSymbol] === true
    );
  }
}
