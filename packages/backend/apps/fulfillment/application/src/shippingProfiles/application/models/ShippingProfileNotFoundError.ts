const isShippingProfileNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isShippingProfileNotFoundError',
);

export class ShippingProfileNotFoundError extends Error {
  public readonly [isShippingProfileNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Shipping profile not found', { cause });
    this[isShippingProfileNotFoundErrorSymbol] = true;
    this.name = 'ShippingProfileNotFoundError';
  }

  public static is(value: unknown): value is ShippingProfileNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isShippingProfileNotFoundErrorSymbol in value &&
      value[isShippingProfileNotFoundErrorSymbol] === true
    );
  }
}
