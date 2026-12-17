const isCurrencyCodeAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-price-application/isCurrencyCodeAlreadyUsedError',
);

export class CurrencyCodeAlreadyUsedError extends Error {
  public readonly [isCurrencyCodeAlreadyUsedErrorSymbol]: true;

  constructor(cause: unknown) {
    super('Currency code is already used', { cause });
    this[isCurrencyCodeAlreadyUsedErrorSymbol] = true;
    this.name = 'CurrencyCodeAlreadyUsedError';
  }

  public static is(value: unknown): value is CurrencyCodeAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isCurrencyCodeAlreadyUsedErrorSymbol in value &&
      value[isCurrencyCodeAlreadyUsedErrorSymbol] === true
    );
  }
}
