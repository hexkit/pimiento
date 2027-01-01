const isShippingOptionNotAvailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isShippingOptionNotAvailableError',
);

export class ShippingOptionNotAvailableError extends Error {
  public readonly [isShippingOptionNotAvailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The cart cannot use the shipping option', { cause });
    this[isShippingOptionNotAvailableErrorSymbol] = true;
    this.name = 'ShippingOptionNotAvailableError';
  }

  public static is(value: unknown): value is ShippingOptionNotAvailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isShippingOptionNotAvailableErrorSymbol in value &&
      value[isShippingOptionNotAvailableErrorSymbol] === true
    );
  }
}
