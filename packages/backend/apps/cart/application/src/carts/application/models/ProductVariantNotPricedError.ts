const isProductVariantNotPricedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isProductVariantNotPricedError',
);

export class ProductVariantNotPricedError extends Error {
  public readonly [isProductVariantNotPricedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The product variant has no price in the currency of the cart', {
      cause,
    });
    this[isProductVariantNotPricedErrorSymbol] = true;
    this.name = 'ProductVariantNotPricedError';
  }

  public static is(value: unknown): value is ProductVariantNotPricedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProductVariantNotPricedErrorSymbol in value &&
      value[isProductVariantNotPricedErrorSymbol] === true
    );
  }
}
