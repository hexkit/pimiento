const isCartAlreadyOpenErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCartAlreadyOpenError',
);

export class CartAlreadyOpenError extends Error {
  public readonly [isCartAlreadyOpenErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The user already has an open cart in the store', { cause });
    this[isCartAlreadyOpenErrorSymbol] = true;
    this.name = 'CartAlreadyOpenError';
  }

  public static is(value: unknown): value is CartAlreadyOpenError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCartAlreadyOpenErrorSymbol in value &&
      value[isCartAlreadyOpenErrorSymbol] === true
    );
  }
}
