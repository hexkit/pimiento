const isShippingProfileEntityRefPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isShippingProfileEntityRefPersistenceUnavailableError',
  );

export class ShippingProfileEntityRefPersistenceUnavailableError extends Error {
  public readonly [isShippingProfileEntityRefPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Shipping profile entity reference persistence is unavailable', {
      cause,
    });
    this[isShippingProfileEntityRefPersistenceUnavailableErrorSymbol] = true;
    this.name = 'ShippingProfileEntityRefPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ShippingProfileEntityRefPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isShippingProfileEntityRefPersistenceUnavailableErrorSymbol in value &&
      value[isShippingProfileEntityRefPersistenceUnavailableErrorSymbol] ===
        true
    );
  }
}
