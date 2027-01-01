const isProductServiceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isProductServiceUnavailableError',
);

export class ProductServiceUnavailableError extends Error {
  public readonly [isProductServiceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product service is unavailable', { cause });
    this[isProductServiceUnavailableErrorSymbol] = true;
    this.name = 'ProductServiceUnavailableError';
  }

  public static is(value: unknown): value is ProductServiceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductServiceUnavailableErrorSymbol in value &&
      value[isProductServiceUnavailableErrorSymbol] === true
    );
  }
}
