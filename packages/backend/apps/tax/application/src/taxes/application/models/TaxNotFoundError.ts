const isTaxNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxNotFoundError',
);

export class TaxNotFoundError extends Error {
  public readonly [isTaxNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax not found', { cause });
    this[isTaxNotFoundErrorSymbol] = true;
    this.name = 'TaxNotFoundError';
  }

  public static is(value: unknown): value is TaxNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxNotFoundErrorSymbol in value &&
      value[isTaxNotFoundErrorSymbol] === true
    );
  }
}
