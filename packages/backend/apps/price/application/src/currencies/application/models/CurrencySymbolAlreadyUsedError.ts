const isCurrencySymbolAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isCurrencySymbolAlreadyUsedError',
);

export class CurrencySymbolAlreadyUsedError extends Error {
  public readonly [isCurrencySymbolAlreadyUsedErrorSymbol]: true;

  constructor(cause: unknown) {
    super('Currency symbol is already used', { cause });
    this[isCurrencySymbolAlreadyUsedErrorSymbol] = true;
    this.name = 'CurrencySymbolAlreadyUsedError';
  }

  public static is(value: unknown): value is CurrencySymbolAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCurrencySymbolAlreadyUsedErrorSymbol in value &&
      value[isCurrencySymbolAlreadyUsedErrorSymbol] === true
    );
  }
}
