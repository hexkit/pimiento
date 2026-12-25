const isProductOptionNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductOptionNotFoundError',
);

export class ProductOptionNotFoundError extends Error {
  public readonly [isProductOptionNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product option not found', { cause });
    this[isProductOptionNotFoundErrorSymbol] = true;
    this.name = 'ProductOptionNotFoundError';
  }

  public static is(value: unknown): value is ProductOptionNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductOptionNotFoundErrorSymbol in value &&
      value[isProductOptionNotFoundErrorSymbol] === true
    );
  }
}
