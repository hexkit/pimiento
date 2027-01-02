const isCartCountryChangedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartCountryChangedError',
);

export class CartCountryChangedError extends Error {
  public readonly [isCartCountryChangedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The cart is for another country than the expected one', { cause });
    this[isCartCountryChangedErrorSymbol] = true;
    this.name = 'CartCountryChangedError';
  }

  public static is(value: unknown): value is CartCountryChangedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartCountryChangedErrorSymbol in value &&
      value[isCartCountryChangedErrorSymbol] === true
    );
  }
}
