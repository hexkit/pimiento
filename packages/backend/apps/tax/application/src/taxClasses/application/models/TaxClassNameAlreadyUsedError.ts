const isTaxClassNameAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxClassNameAlreadyUsedError',
);

export class TaxClassNameAlreadyUsedError extends Error {
  public readonly [isTaxClassNameAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax class name is already used', { cause });
    this[isTaxClassNameAlreadyUsedErrorSymbol] = true;
    this.name = 'TaxClassNameAlreadyUsedError';
  }

  public static is(value: unknown): value is TaxClassNameAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxClassNameAlreadyUsedErrorSymbol in value &&
      value[isTaxClassNameAlreadyUsedErrorSymbol] === true
    );
  }
}
