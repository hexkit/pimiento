const isProductVariantNotShippableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isProductVariantNotShippableError',
);

export class ProductVariantNotShippableError extends Error {
  public readonly [isProductVariantNotShippableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The product of the variant has no shipping profile', { cause });
    this[isProductVariantNotShippableErrorSymbol] = true;
    this.name = 'ProductVariantNotShippableError';
  }

  public static is(value: unknown): value is ProductVariantNotShippableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductVariantNotShippableErrorSymbol in value &&
      value[isProductVariantNotShippableErrorSymbol] === true
    );
  }
}
