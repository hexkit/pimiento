const isPriceInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isPriceInvalidError',
);

export class PriceInvalidError extends Error {
  public readonly [isPriceInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Price is invalid', { cause });
    this[isPriceInvalidErrorSymbol] = true;
    this.name = 'PriceInvalidError';
  }

  public static is(value: unknown): value is PriceInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceInvalidErrorSymbol in value &&
      value[isPriceInvalidErrorSymbol] === true
    );
  }
}
