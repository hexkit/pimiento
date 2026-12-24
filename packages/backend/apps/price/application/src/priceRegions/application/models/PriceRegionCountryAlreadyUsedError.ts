const isPriceRegionCountryAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isPriceRegionCountryAlreadyUsedError',
);

export class PriceRegionCountryAlreadyUsedError extends Error {
  public readonly [isPriceRegionCountryAlreadyUsedErrorSymbol]: true;

  constructor(cause: unknown) {
    super('Another price region of the store has the country', { cause });
    this[isPriceRegionCountryAlreadyUsedErrorSymbol] = true;
    this.name = 'PriceRegionCountryAlreadyUsedError';
  }

  public static is(
    value: unknown,
  ): value is PriceRegionCountryAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isPriceRegionCountryAlreadyUsedErrorSymbol in value &&
      value[isPriceRegionCountryAlreadyUsedErrorSymbol] === true
    );
  }
}
