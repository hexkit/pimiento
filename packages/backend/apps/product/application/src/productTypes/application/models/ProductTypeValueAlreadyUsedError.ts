const isProductTypeValueAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductTypeValueAlreadyUsedError',
);

export class ProductTypeValueAlreadyUsedError extends Error {
  public readonly [isProductTypeValueAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product type value already used', { cause });
    this[isProductTypeValueAlreadyUsedErrorSymbol] = true;
    this.name = 'ProductTypeValueAlreadyUsedError';
  }

  public static is(value: unknown): value is ProductTypeValueAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductTypeValueAlreadyUsedErrorSymbol in value &&
      value[isProductTypeValueAlreadyUsedErrorSymbol] === true
    );
  }
}
