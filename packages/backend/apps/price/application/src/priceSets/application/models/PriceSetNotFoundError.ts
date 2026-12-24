const isPriceSetNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isPriceSetNotFoundError',
);

export class PriceSetNotFoundError extends Error {
  public readonly [isPriceSetNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Price set not found', { cause });
    this[isPriceSetNotFoundErrorSymbol] = true;
    this.name = 'PriceSetNotFoundError';
  }

  public static is(value: unknown): value is PriceSetNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceSetNotFoundErrorSymbol in value &&
      value[isPriceSetNotFoundErrorSymbol] === true
    );
  }
}
