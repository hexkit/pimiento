const isCartLimitReachedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartLimitReachedError',
);

export class CartLimitReachedError extends Error {
  public readonly [isCartLimitReachedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The cart has too many items or units', { cause });
    this[isCartLimitReachedErrorSymbol] = true;
    this.name = 'CartLimitReachedError';
  }

  public static is(value: unknown): value is CartLimitReachedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartLimitReachedErrorSymbol in value &&
      value[isCartLimitReachedErrorSymbol] === true
    );
  }
}
