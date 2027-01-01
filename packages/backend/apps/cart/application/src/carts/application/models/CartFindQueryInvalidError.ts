const isCartFindQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartFindQueryInvalidError',
);

export class CartFindQueryInvalidError extends Error {
  public readonly [isCartFindQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid cart find query', { cause });
    this[isCartFindQueryInvalidErrorSymbol] = true;
    this.name = 'CartFindQueryInvalidError';
  }

  public static is(value: unknown): value is CartFindQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartFindQueryInvalidErrorSymbol in value &&
      value[isCartFindQueryInvalidErrorSymbol] === true
    );
  }
}
