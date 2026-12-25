const isProductCategoryHasChildrenErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductCategoryHasChildrenError',
);

export class ProductCategoryHasChildrenError extends Error {
  public readonly [isProductCategoryHasChildrenErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product category has children', { cause });
    this[isProductCategoryHasChildrenErrorSymbol] = true;
    this.name = 'ProductCategoryHasChildrenError';
  }

  public static is(value: unknown): value is ProductCategoryHasChildrenError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductCategoryHasChildrenErrorSymbol in value &&
      value[isProductCategoryHasChildrenErrorSymbol] === true
    );
  }
}
