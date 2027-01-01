const isCartCountryMismatchErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartCountryMismatchError',
);

export class CartCountryMismatchError extends Error {
  public readonly [isCartCountryMismatchErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The shipping address is not in the country of the cart', { cause });
    this[isCartCountryMismatchErrorSymbol] = true;
    this.name = 'CartCountryMismatchError';
  }

  public static is(value: unknown): value is CartCountryMismatchError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartCountryMismatchErrorSymbol in value &&
      value[isCartCountryMismatchErrorSymbol] === true
    );
  }
}
