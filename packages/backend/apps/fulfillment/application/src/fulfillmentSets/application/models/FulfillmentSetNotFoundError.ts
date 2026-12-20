const isFulfillmentSetNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isFulfillmentSetNotFoundError',
);

export class FulfillmentSetNotFoundError extends Error {
  public readonly [isFulfillmentSetNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Fulfillment set not found', { cause });
    this[isFulfillmentSetNotFoundErrorSymbol] = true;
    this.name = 'FulfillmentSetNotFoundError';
  }

  public static is(value: unknown): value is FulfillmentSetNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isFulfillmentSetNotFoundErrorSymbol in value &&
      value[isFulfillmentSetNotFoundErrorSymbol] === true
    );
  }
}
