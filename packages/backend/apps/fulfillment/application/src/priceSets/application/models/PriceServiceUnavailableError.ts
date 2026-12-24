const isPriceServiceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isPriceServiceUnavailableError',
);

export class PriceServiceUnavailableError extends Error {
  public readonly [isPriceServiceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Price service is unavailable', { cause });
    this[isPriceServiceUnavailableErrorSymbol] = true;
    this.name = 'PriceServiceUnavailableError';
  }

  public static is(value: unknown): value is PriceServiceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceServiceUnavailableErrorSymbol in value &&
      value[isPriceServiceUnavailableErrorSymbol] === true
    );
  }
}
