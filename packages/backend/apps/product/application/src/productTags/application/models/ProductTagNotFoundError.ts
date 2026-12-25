const isProductTagNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductTagNotFoundError',
);

export class ProductTagNotFoundError extends Error {
  public readonly [isProductTagNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product tag not found', { cause });
    this[isProductTagNotFoundErrorSymbol] = true;
    this.name = 'ProductTagNotFoundError';
  }

  public static is(value: unknown): value is ProductTagNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductTagNotFoundErrorSymbol in value &&
      value[isProductTagNotFoundErrorSymbol] === true
    );
  }
}
