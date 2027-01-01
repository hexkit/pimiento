const isCartAmountChangedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartAmountChangedError',
);

export class CartAmountChangedError extends Error {
  public readonly [isCartAmountChangedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The amount of the cart is not the expected one', { cause });
    this[isCartAmountChangedErrorSymbol] = true;
    this.name = 'CartAmountChangedError';
  }

  public static is(value: unknown): value is CartAmountChangedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartAmountChangedErrorSymbol in value &&
      value[isCartAmountChangedErrorSymbol] === true
    );
  }
}
