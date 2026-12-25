const isProductTagValueAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-product-application/isProductTagValueAlreadyUsedError',
);

export class ProductTagValueAlreadyUsedError extends Error {
  public readonly [isProductTagValueAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Product tag value already used', { cause });
    this[isProductTagValueAlreadyUsedErrorSymbol] = true;
    this.name = 'ProductTagValueAlreadyUsedError';
  }

  public static is(value: unknown): value is ProductTagValueAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductTagValueAlreadyUsedErrorSymbol in value &&
      value[isProductTagValueAlreadyUsedErrorSymbol] === true
    );
  }
}
