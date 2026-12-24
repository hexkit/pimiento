const isShippingOptionPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-fulfillment-application/isShippingOptionPersistenceUnavailableError',
  );

export class ShippingOptionPersistenceUnavailableError extends Error {
  public readonly [isShippingOptionPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Shipping option persistence is unavailable', { cause });
    this[isShippingOptionPersistenceUnavailableErrorSymbol] = true;
    this.name = 'ShippingOptionPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ShippingOptionPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isShippingOptionPersistenceUnavailableErrorSymbol in value &&
      value[isShippingOptionPersistenceUnavailableErrorSymbol] === true
    );
  }
}
