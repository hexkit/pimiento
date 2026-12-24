const isPriceRegionInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isPriceRegionInvalidError',
);

export class PriceRegionInvalidError extends Error {
  public readonly [isPriceRegionInvalidErrorSymbol]: true;

  constructor() {
    super('Price region is invalid');
    this[isPriceRegionInvalidErrorSymbol] = true;
    this.name = 'PriceRegionInvalidError';
  }

  public static is(value: unknown): value is PriceRegionInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceRegionInvalidErrorSymbol in value &&
      value[isPriceRegionInvalidErrorSymbol] === true
    );
  }
}
