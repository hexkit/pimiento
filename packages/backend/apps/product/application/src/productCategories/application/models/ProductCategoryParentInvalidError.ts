const isProductCategoryParentInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductCategoryParentInvalidError',
);

export class ProductCategoryParentInvalidError extends Error {
  public readonly [isProductCategoryParentInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid product category parent', { cause });
    this[isProductCategoryParentInvalidErrorSymbol] = true;
    this.name = 'ProductCategoryParentInvalidError';
  }

  public static is(value: unknown): value is ProductCategoryParentInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductCategoryParentInvalidErrorSymbol in value &&
      value[isProductCategoryParentInvalidErrorSymbol] === true
    );
  }
}
