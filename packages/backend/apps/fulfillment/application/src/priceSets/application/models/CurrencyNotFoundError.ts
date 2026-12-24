const isCurrencyNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isCurrencyNotFoundError',
);

export class CurrencyNotFoundError extends Error {
  public readonly [isCurrencyNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Currency not found', { cause });
    this[isCurrencyNotFoundErrorSymbol] = true;
    this.name = 'CurrencyNotFoundError';
  }

  public static is(value: unknown): value is CurrencyNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCurrencyNotFoundErrorSymbol in value &&
      value[isCurrencyNotFoundErrorSymbol] === true
    );
  }
}
