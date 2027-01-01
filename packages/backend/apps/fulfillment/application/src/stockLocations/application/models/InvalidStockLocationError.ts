const isInvalidStockLocationErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isInvalidStockLocationError',
);

export class InvalidStockLocationError extends Error {
  public readonly [isInvalidStockLocationErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid stock location', { cause });
    this[isInvalidStockLocationErrorSymbol] = true;
    this.name = 'InvalidStockLocationError';
  }

  public static is(value: unknown): value is InvalidStockLocationError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isInvalidStockLocationErrorSymbol in value &&
      value[isInvalidStockLocationErrorSymbol] === true
    );
  }
}
