const isCurrencyInUseErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isCurrencyInUseError',
);

export class CurrencyInUseError extends Error {
  public readonly [isCurrencyInUseErrorSymbol]: true;

  constructor(cause: unknown) {
    super('Currency is in use', { cause });
    this[isCurrencyInUseErrorSymbol] = true;
    this.name = 'CurrencyInUseError';
  }

  public static is(value: unknown): value is CurrencyInUseError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCurrencyInUseErrorSymbol in value &&
      value[isCurrencyInUseErrorSymbol] === true
    );
  }
}
