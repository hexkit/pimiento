const isProductOptionInUseErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductOptionInUseError',
);

export class ProductOptionInUseError extends Error {
  public readonly [isProductOptionInUseErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product option in use', { cause });
    this[isProductOptionInUseErrorSymbol] = true;
    this.name = 'ProductOptionInUseError';
  }

  public static is(value: unknown): value is ProductOptionInUseError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductOptionInUseErrorSymbol in value &&
      value[isProductOptionInUseErrorSymbol] === true
    );
  }
}
