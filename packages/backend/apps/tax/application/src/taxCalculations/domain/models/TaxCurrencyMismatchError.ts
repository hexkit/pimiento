const isTaxCurrencyMismatchErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxCurrencyMismatchError',
);

export class TaxCurrencyMismatchError extends Error {
  public readonly [isTaxCurrencyMismatchErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax rule has another currency than the order', { cause });
    this[isTaxCurrencyMismatchErrorSymbol] = true;
    this.name = 'TaxCurrencyMismatchError';
  }

  public static is(value: unknown): value is TaxCurrencyMismatchError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxCurrencyMismatchErrorSymbol in value &&
      value[isTaxCurrencyMismatchErrorSymbol] === true
    );
  }
}
