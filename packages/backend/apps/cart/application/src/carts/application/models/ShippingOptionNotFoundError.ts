const isShippingOptionNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isShippingOptionNotFoundError',
);

export class ShippingOptionNotFoundError extends Error {
  public readonly [isShippingOptionNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Shipping option not found', { cause });
    this[isShippingOptionNotFoundErrorSymbol] = true;
    this.name = 'ShippingOptionNotFoundError';
  }

  public static is(value: unknown): value is ShippingOptionNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isShippingOptionNotFoundErrorSymbol in value &&
      value[isShippingOptionNotFoundErrorSymbol] === true
    );
  }
}
