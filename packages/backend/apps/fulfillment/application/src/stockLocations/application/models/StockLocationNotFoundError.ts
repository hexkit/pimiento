const isStockLocationNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isStockLocationNotFoundError',
);

export class StockLocationNotFoundError extends Error {
  public readonly [isStockLocationNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Stock location not found', { cause });
    this[isStockLocationNotFoundErrorSymbol] = true;
    this.name = 'StockLocationNotFoundError';
  }

  public static is(value: unknown): value is StockLocationNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStockLocationNotFoundErrorSymbol in value &&
      value[isStockLocationNotFoundErrorSymbol] === true
    );
  }
}
