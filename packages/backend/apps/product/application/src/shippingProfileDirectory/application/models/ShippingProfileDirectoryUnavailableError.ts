const isShippingProfileDirectoryUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-product-application/isShippingProfileDirectoryUnavailableError',
  );

export class ShippingProfileDirectoryUnavailableError extends Error {
  public readonly [isShippingProfileDirectoryUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Shipping profile directory is unavailable', { cause });
    this[isShippingProfileDirectoryUnavailableErrorSymbol] = true;
    this.name = 'ShippingProfileDirectoryUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ShippingProfileDirectoryUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isShippingProfileDirectoryUnavailableErrorSymbol in value &&
      value[isShippingProfileDirectoryUnavailableErrorSymbol] === true
    );
  }
}
