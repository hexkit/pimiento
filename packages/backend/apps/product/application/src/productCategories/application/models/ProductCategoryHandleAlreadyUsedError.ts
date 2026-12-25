const isProductCategoryHandleAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductCategoryHandleAlreadyUsedError',
);

export class ProductCategoryHandleAlreadyUsedError extends Error {
  public readonly [isProductCategoryHandleAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product category handle already used', { cause });
    this[isProductCategoryHandleAlreadyUsedErrorSymbol] = true;
    this.name = 'ProductCategoryHandleAlreadyUsedError';
  }

  public static is(
    value: unknown,
  ): value is ProductCategoryHandleAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductCategoryHandleAlreadyUsedErrorSymbol in value &&
      value[isProductCategoryHandleAlreadyUsedErrorSymbol] === true
    );
  }
}
