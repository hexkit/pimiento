const isProductImageNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductImageNotFoundError',
);

export class ProductImageNotFoundError extends Error {
  public readonly [isProductImageNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product image not found', { cause });
    this[isProductImageNotFoundErrorSymbol] = true;
    this.name = 'ProductImageNotFoundError';
  }

  public static is(value: unknown): value is ProductImageNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductImageNotFoundErrorSymbol in value &&
      value[isProductImageNotFoundErrorSymbol] === true
    );
  }
}
