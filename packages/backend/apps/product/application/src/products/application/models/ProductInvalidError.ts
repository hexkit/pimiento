const isProductInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductInvalidError',
);

export class ProductInvalidError extends Error {
  public readonly [isProductInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid product', { cause });
    this[isProductInvalidErrorSymbol] = true;
    this.name = 'ProductInvalidError';
  }

  public static is(value: unknown): value is ProductInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductInvalidErrorSymbol in value &&
      value[isProductInvalidErrorSymbol] === true
    );
  }
}
