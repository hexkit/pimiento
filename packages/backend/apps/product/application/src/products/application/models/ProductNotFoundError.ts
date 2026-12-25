const isProductNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductNotFoundError',
);

export class ProductNotFoundError extends Error {
  public readonly [isProductNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product not found', { cause });
    this[isProductNotFoundErrorSymbol] = true;
    this.name = 'ProductNotFoundError';
  }

  public static is(value: unknown): value is ProductNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductNotFoundErrorSymbol in value &&
      value[isProductNotFoundErrorSymbol] === true
    );
  }
}
