const isProductVariantNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductVariantNotFoundError',
);

export class ProductVariantNotFoundError extends Error {
  public readonly [isProductVariantNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product variant not found', { cause });
    this[isProductVariantNotFoundErrorSymbol] = true;
    this.name = 'ProductVariantNotFoundError';
  }

  public static is(value: unknown): value is ProductVariantNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductVariantNotFoundErrorSymbol in value &&
      value[isProductVariantNotFoundErrorSymbol] === true
    );
  }
}
