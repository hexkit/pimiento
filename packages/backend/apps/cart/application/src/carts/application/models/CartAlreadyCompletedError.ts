const isCartAlreadyCompletedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartAlreadyCompletedError',
);

export class CartAlreadyCompletedError extends Error {
  public readonly [isCartAlreadyCompletedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The cart is already completed', { cause });
    this[isCartAlreadyCompletedErrorSymbol] = true;
    this.name = 'CartAlreadyCompletedError';
  }

  public static is(value: unknown): value is CartAlreadyCompletedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartAlreadyCompletedErrorSymbol in value &&
      value[isCartAlreadyCompletedErrorSymbol] === true
    );
  }
}
