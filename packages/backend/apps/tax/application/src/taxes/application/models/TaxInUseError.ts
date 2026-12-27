const isTaxInUseErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxInUseError',
);

export class TaxInUseError extends Error {
  public readonly [isTaxInUseErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax is in use', { cause });
    this[isTaxInUseErrorSymbol] = true;
    this.name = 'TaxInUseError';
  }

  public static is(value: unknown): value is TaxInUseError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxInUseErrorSymbol in value &&
      value[isTaxInUseErrorSymbol] === true
    );
  }
}
