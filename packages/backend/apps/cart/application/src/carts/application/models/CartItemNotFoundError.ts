const isCartItemNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartItemNotFoundError',
);

export class CartItemNotFoundError extends Error {
  public readonly [isCartItemNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Cart item not found', { cause });
    this[isCartItemNotFoundErrorSymbol] = true;
    this.name = 'CartItemNotFoundError';
  }

  public static is(value: unknown): value is CartItemNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartItemNotFoundErrorSymbol in value &&
      value[isCartItemNotFoundErrorSymbol] === true
    );
  }
}
