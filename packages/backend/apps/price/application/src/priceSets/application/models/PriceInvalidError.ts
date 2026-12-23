const isPriceInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isPriceInvalidError',
);

export class PriceInvalidError extends Error {
  public readonly [isPriceInvalidErrorSymbol]: true;

  constructor() {
    super('Price is invalid');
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
