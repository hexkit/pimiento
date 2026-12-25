const isProductVariantOptionsInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductVariantOptionsInvalidError',
);

export class ProductVariantOptionsInvalidError extends Error {
  public readonly [isProductVariantOptionsInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid product variant options', { cause });
    this[isProductVariantOptionsInvalidErrorSymbol] = true;
    this.name = 'ProductVariantOptionsInvalidError';
  }

  public static is(value: unknown): value is ProductVariantOptionsInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductVariantOptionsInvalidErrorSymbol in value &&
      value[isProductVariantOptionsInvalidErrorSymbol] === true
    );
  }
}
