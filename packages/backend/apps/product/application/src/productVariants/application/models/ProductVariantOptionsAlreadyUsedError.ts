const isProductVariantOptionsAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductVariantOptionsAlreadyUsedError',
);

export class ProductVariantOptionsAlreadyUsedError extends Error {
  public readonly [isProductVariantOptionsAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product variant options already used', { cause });
    this[isProductVariantOptionsAlreadyUsedErrorSymbol] = true;
    this.name = 'ProductVariantOptionsAlreadyUsedError';
  }

  public static is(
    value: unknown,
  ): value is ProductVariantOptionsAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductVariantOptionsAlreadyUsedErrorSymbol in value &&
      value[isProductVariantOptionsAlreadyUsedErrorSymbol] === true
    );
  }
}
