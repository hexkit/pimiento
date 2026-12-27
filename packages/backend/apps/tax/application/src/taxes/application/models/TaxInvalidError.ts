const isTaxInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxInvalidError',
);

export class TaxInvalidError extends Error {
  public readonly [isTaxInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax is invalid', { cause });
    this[isTaxInvalidErrorSymbol] = true;
    this.name = 'TaxInvalidError';
  }

  public static is(value: unknown): value is TaxInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxInvalidErrorSymbol in value &&
      value[isTaxInvalidErrorSymbol] === true
    );
  }
}
