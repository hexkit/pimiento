const isPriceRegionNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isPriceRegionNotFoundError',
);

export class PriceRegionNotFoundError extends Error {
  public readonly [isPriceRegionNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Price region not found', { cause });
    this[isPriceRegionNotFoundErrorSymbol] = true;
    this.name = 'PriceRegionNotFoundError';
  }

  public static is(value: unknown): value is PriceRegionNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceRegionNotFoundErrorSymbol in value &&
      value[isPriceRegionNotFoundErrorSymbol] === true
    );
  }
}
