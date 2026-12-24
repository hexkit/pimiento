const isPriceRegionFindQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isPriceRegionFindQueryInvalidError',
);

export class PriceRegionFindQueryInvalidError extends Error {
  public readonly [isPriceRegionFindQueryInvalidErrorSymbol]: true;

  constructor() {
    super('Invalid price region find query');
    this[isPriceRegionFindQueryInvalidErrorSymbol] = true;
    this.name = 'PriceRegionFindQueryInvalidError';
  }

  public static is(value: unknown): value is PriceRegionFindQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceRegionFindQueryInvalidErrorSymbol in value &&
      value[isPriceRegionFindQueryInvalidErrorSymbol] === true
    );
  }
}
