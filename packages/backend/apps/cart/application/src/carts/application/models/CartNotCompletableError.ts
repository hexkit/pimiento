const isCartNotCompletableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartNotCompletableError',
);

export class CartNotCompletableError extends Error {
  public readonly [isCartNotCompletableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The cart has issues', { cause });
    this[isCartNotCompletableErrorSymbol] = true;
    this.name = 'CartNotCompletableError';
  }

  public static is(value: unknown): value is CartNotCompletableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartNotCompletableErrorSymbol in value &&
      value[isCartNotCompletableErrorSymbol] === true
    );
  }
}
