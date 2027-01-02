const isTaxServiceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isTaxServiceUnavailableError',
);

export class TaxServiceUnavailableError extends Error {
  public readonly [isTaxServiceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax service is unavailable', { cause });
    this[isTaxServiceUnavailableErrorSymbol] = true;
    this.name = 'TaxServiceUnavailableError';
  }

  public static is(value: unknown): value is TaxServiceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxServiceUnavailableErrorSymbol in value &&
      value[isTaxServiceUnavailableErrorSymbol] === true
    );
  }
}
