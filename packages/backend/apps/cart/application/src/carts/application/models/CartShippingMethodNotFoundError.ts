const isCartShippingMethodNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartShippingMethodNotFoundError',
);

export class CartShippingMethodNotFoundError extends Error {
  public readonly [isCartShippingMethodNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Cart shipping method not found', { cause });
    this[isCartShippingMethodNotFoundErrorSymbol] = true;
    this.name = 'CartShippingMethodNotFoundError';
  }

  public static is(value: unknown): value is CartShippingMethodNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartShippingMethodNotFoundErrorSymbol in value &&
      value[isCartShippingMethodNotFoundErrorSymbol] === true
    );
  }
}
