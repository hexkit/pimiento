const isProductHandleAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductHandleAlreadyUsedError',
);

export class ProductHandleAlreadyUsedError extends Error {
  public readonly [isProductHandleAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product handle already used', { cause });
    this[isProductHandleAlreadyUsedErrorSymbol] = true;
    this.name = 'ProductHandleAlreadyUsedError';
  }

  public static is(value: unknown): value is ProductHandleAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductHandleAlreadyUsedErrorSymbol in value &&
      value[isProductHandleAlreadyUsedErrorSymbol] === true
    );
  }
}
