const isFulfillmentSearchQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isFulfillmentSearchQueryInvalidError',
);

export class FulfillmentSearchQueryInvalidError extends Error {
  public readonly [isFulfillmentSearchQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid fulfillment search query', { cause });
    this[isFulfillmentSearchQueryInvalidErrorSymbol] = true;
    this.name = 'FulfillmentSearchQueryInvalidError';
  }

  public static is(
    value: unknown,
  ): value is FulfillmentSearchQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isFulfillmentSearchQueryInvalidErrorSymbol in value &&
      value[isFulfillmentSearchQueryInvalidErrorSymbol] === true
    );
  }
}
