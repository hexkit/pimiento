const isCurrencyInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isCurrencyInvalidError',
);

export class CurrencyInvalidError extends Error {
  public readonly [isCurrencyInvalidErrorSymbol]: true;

  constructor() {
    super('Currency is invalid');
    this[isCurrencyInvalidErrorSymbol] = true;
    this.name = 'CurrencyInvalidError';
  }

  public static is(value: unknown): value is CurrencyInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCurrencyInvalidErrorSymbol in value &&
      value[isCurrencyInvalidErrorSymbol] === true
    );
  }
}
