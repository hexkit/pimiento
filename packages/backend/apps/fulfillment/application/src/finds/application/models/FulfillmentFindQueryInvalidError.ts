const isFulfillmentFindQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isFulfillmentFindQueryInvalidError',
);

export class FulfillmentFindQueryInvalidError extends Error {
  public readonly [isFulfillmentFindQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid fulfillment find query', { cause });
    this[isFulfillmentFindQueryInvalidErrorSymbol] = true;
    this.name = 'FulfillmentFindQueryInvalidError';
  }

  public static is(value: unknown): value is FulfillmentFindQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isFulfillmentFindQueryInvalidErrorSymbol in value &&
      value[isFulfillmentFindQueryInvalidErrorSymbol] === true
    );
  }
}
