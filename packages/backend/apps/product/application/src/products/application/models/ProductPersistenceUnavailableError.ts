const isProductPersistenceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductPersistenceUnavailableError',
);

export class ProductPersistenceUnavailableError extends Error {
  public readonly [isProductPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product persistence is unavailable', { cause });
    this[isProductPersistenceUnavailableErrorSymbol] = true;
    this.name = 'ProductPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ProductPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductPersistenceUnavailableErrorSymbol in value &&
      value[isProductPersistenceUnavailableErrorSymbol] === true
    );
  }
}
