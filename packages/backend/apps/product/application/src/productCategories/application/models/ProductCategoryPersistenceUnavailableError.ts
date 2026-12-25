const isProductCategoryPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isProductCategoryPersistenceUnavailableError',
  );

export class ProductCategoryPersistenceUnavailableError extends Error {
  public readonly [isProductCategoryPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product category persistence is unavailable', { cause });
    this[isProductCategoryPersistenceUnavailableErrorSymbol] = true;
    this.name = 'ProductCategoryPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ProductCategoryPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductCategoryPersistenceUnavailableErrorSymbol in value &&
      value[isProductCategoryPersistenceUnavailableErrorSymbol] === true
    );
  }
}
