const isProductOptionPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isProductOptionPersistenceUnavailableError',
  );

export class ProductOptionPersistenceUnavailableError extends Error {
  public readonly [isProductOptionPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product option persistence is unavailable', { cause });
    this[isProductOptionPersistenceUnavailableErrorSymbol] = true;
    this.name = 'ProductOptionPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ProductOptionPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductOptionPersistenceUnavailableErrorSymbol in value &&
      value[isProductOptionPersistenceUnavailableErrorSymbol] === true
    );
  }
}
