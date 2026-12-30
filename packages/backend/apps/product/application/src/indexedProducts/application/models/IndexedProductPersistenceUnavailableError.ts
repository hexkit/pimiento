const isIndexedProductPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isIndexedProductPersistenceUnavailableError',
  );

export class IndexedProductPersistenceUnavailableError extends Error {
  public readonly [isIndexedProductPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product index is unavailable', { cause });
    this[isIndexedProductPersistenceUnavailableErrorSymbol] = true;
    this.name = 'IndexedProductPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is IndexedProductPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isIndexedProductPersistenceUnavailableErrorSymbol in value &&
      value[isIndexedProductPersistenceUnavailableErrorSymbol] === true
    );
  }
}
