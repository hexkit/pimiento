const isShippingProfilePersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-fulfillment-application/isShippingProfilePersistenceUnavailableError',
  );

export class ShippingProfilePersistenceUnavailableError extends Error {
  public readonly [isShippingProfilePersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Shipping profile persistence is unavailable', { cause });
    this[isShippingProfilePersistenceUnavailableErrorSymbol] = true;
    this.name = 'ShippingProfilePersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ShippingProfilePersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isShippingProfilePersistenceUnavailableErrorSymbol in value &&
      value[isShippingProfilePersistenceUnavailableErrorSymbol] === true
    );
  }
}
