const isProductTypeNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductTypeNotFoundError',
);

export class ProductTypeNotFoundError extends Error {
  public readonly [isProductTypeNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product type not found', { cause });
    this[isProductTypeNotFoundErrorSymbol] = true;
    this.name = 'ProductTypeNotFoundError';
  }

  public static is(value: unknown): value is ProductTypeNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductTypeNotFoundErrorSymbol in value &&
      value[isProductTypeNotFoundErrorSymbol] === true
    );
  }
}
