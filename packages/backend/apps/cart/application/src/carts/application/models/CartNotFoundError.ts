const isCartNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartNotFoundError',
);

export class CartNotFoundError extends Error {
  public readonly [isCartNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Cart not found', { cause });
    this[isCartNotFoundErrorSymbol] = true;
    this.name = 'CartNotFoundError';
  }

  public static is(value: unknown): value is CartNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartNotFoundErrorSymbol in value &&
      value[isCartNotFoundErrorSymbol] === true
    );
  }
}
