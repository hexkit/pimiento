const isProductTypePersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isProductTypePersistenceUnavailableError',
  );

export class ProductTypePersistenceUnavailableError extends Error {
  public readonly [isProductTypePersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product type persistence is unavailable', { cause });
    this[isProductTypePersistenceUnavailableErrorSymbol] = true;
    this.name = 'ProductTypePersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ProductTypePersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductTypePersistenceUnavailableErrorSymbol in value &&
      value[isProductTypePersistenceUnavailableErrorSymbol] === true
    );
  }
}
