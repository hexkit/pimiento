const isProductVariantCodeAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductVariantCodeAlreadyUsedError',
);

export class ProductVariantCodeAlreadyUsedError extends Error {
  public readonly [isProductVariantCodeAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product variant code already used', { cause });
    this[isProductVariantCodeAlreadyUsedErrorSymbol] = true;
    this.name = 'ProductVariantCodeAlreadyUsedError';
  }

  public static is(
    value: unknown,
  ): value is ProductVariantCodeAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductVariantCodeAlreadyUsedErrorSymbol in value &&
      value[isProductVariantCodeAlreadyUsedErrorSymbol] === true
    );
  }
}
