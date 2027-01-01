const isFulfillmentServiceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isFulfillmentServiceUnavailableError',
);

export class FulfillmentServiceUnavailableError extends Error {
  public readonly [isFulfillmentServiceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Fulfillment service is unavailable', { cause });
    this[isFulfillmentServiceUnavailableErrorSymbol] = true;
    this.name = 'FulfillmentServiceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is FulfillmentServiceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isFulfillmentServiceUnavailableErrorSymbol in value &&
      value[isFulfillmentServiceUnavailableErrorSymbol] === true
    );
  }
}
