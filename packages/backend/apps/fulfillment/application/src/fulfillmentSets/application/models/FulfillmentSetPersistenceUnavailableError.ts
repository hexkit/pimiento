const isFulfillmentSetPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-fulfillment-application/isFulfillmentSetPersistenceUnavailableError',
  );

export class FulfillmentSetPersistenceUnavailableError extends Error {
  public readonly [isFulfillmentSetPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Fulfillment set persistence is unavailable', { cause });
    this[isFulfillmentSetPersistenceUnavailableErrorSymbol] = true;
    this.name = 'FulfillmentSetPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is FulfillmentSetPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isFulfillmentSetPersistenceUnavailableErrorSymbol in value &&
      value[isFulfillmentSetPersistenceUnavailableErrorSymbol] === true
    );
  }
}
