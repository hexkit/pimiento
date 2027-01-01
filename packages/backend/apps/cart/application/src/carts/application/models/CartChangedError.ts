const isCartChangedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartChangedError',
);

export class CartChangedError extends Error {
  public readonly [isCartChangedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The cart changed meanwhile', { cause });
    this[isCartChangedErrorSymbol] = true;
    this.name = 'CartChangedError';
  }

  public static is(value: unknown): value is CartChangedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartChangedErrorSymbol in value &&
      value[isCartChangedErrorSymbol] === true
    );
  }
}
