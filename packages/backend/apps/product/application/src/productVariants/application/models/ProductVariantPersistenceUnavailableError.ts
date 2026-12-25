const isProductVariantPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isProductVariantPersistenceUnavailableError',
  );

export class ProductVariantPersistenceUnavailableError extends Error {
  public readonly [isProductVariantPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product variant persistence is unavailable', { cause });
    this[isProductVariantPersistenceUnavailableErrorSymbol] = true;
    this.name = 'ProductVariantPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ProductVariantPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductVariantPersistenceUnavailableErrorSymbol in value &&
      value[isProductVariantPersistenceUnavailableErrorSymbol] === true
    );
  }
}
