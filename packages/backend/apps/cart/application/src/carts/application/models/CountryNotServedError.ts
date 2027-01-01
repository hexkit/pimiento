const isCountryNotServedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-cart-application/isCountryNotServedError',
);

export class CountryNotServedError extends Error {
  public readonly [isCountryNotServedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('The store does not serve the country', { cause });
    this[isCountryNotServedErrorSymbol] = true;
    this.name = 'CountryNotServedError';
  }

  public static is(value: unknown): value is CountryNotServedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCountryNotServedErrorSymbol in value &&
      value[isCountryNotServedErrorSymbol] === true
    );
  }
}
