const isProductCategoryNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductCategoryNotFoundError',
);

export class ProductCategoryNotFoundError extends Error {
  public readonly [isProductCategoryNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product category not found', { cause });
    this[isProductCategoryNotFoundErrorSymbol] = true;
    this.name = 'ProductCategoryNotFoundError';
  }

  public static is(value: unknown): value is ProductCategoryNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductCategoryNotFoundErrorSymbol in value &&
      value[isProductCategoryNotFoundErrorSymbol] === true
    );
  }
}
