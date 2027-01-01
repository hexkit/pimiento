const isStockLocationInUseErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isStockLocationInUseError',
);

export class StockLocationInUseError extends Error {
  public readonly [isStockLocationInUseErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Stock location in use', { cause });
    this[isStockLocationInUseErrorSymbol] = true;
    this.name = 'StockLocationInUseError';
  }

  public static is(value: unknown): value is StockLocationInUseError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStockLocationInUseErrorSymbol in value &&
      value[isStockLocationInUseErrorSymbol] === true
    );
  }
}
