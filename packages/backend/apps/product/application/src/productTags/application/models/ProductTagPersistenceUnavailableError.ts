const isProductTagPersistenceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductTagPersistenceUnavailableError',
);

export class ProductTagPersistenceUnavailableError extends Error {
  public readonly [isProductTagPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product tag persistence is unavailable', { cause });
    this[isProductTagPersistenceUnavailableErrorSymbol] = true;
    this.name = 'ProductTagPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ProductTagPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductTagPersistenceUnavailableErrorSymbol in value &&
      value[isProductTagPersistenceUnavailableErrorSymbol] === true
    );
  }
}
