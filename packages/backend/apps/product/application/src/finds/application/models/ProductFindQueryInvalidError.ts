const isProductFindQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductFindQueryInvalidError',
);

export class ProductFindQueryInvalidError extends Error {
  public readonly [isProductFindQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid product find query', { cause });
    this[isProductFindQueryInvalidErrorSymbol] = true;
    this.name = 'ProductFindQueryInvalidError';
  }

  public static is(value: unknown): value is ProductFindQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductFindQueryInvalidErrorSymbol in value &&
      value[isProductFindQueryInvalidErrorSymbol] === true
    );
  }
}
