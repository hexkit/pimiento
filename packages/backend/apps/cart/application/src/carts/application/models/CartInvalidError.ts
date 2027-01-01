const isCartInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartInvalidError',
);

export class CartInvalidError extends Error {
  public readonly [isCartInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid cart', { cause });
    this[isCartInvalidErrorSymbol] = true;
    this.name = 'CartInvalidError';
  }

  public static is(value: unknown): value is CartInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartInvalidErrorSymbol in value &&
      value[isCartInvalidErrorSymbol] === true
    );
  }
}
