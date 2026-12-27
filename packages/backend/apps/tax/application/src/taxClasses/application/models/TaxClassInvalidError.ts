const isTaxClassInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxClassInvalidError',
);

export class TaxClassInvalidError extends Error {
  public readonly [isTaxClassInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax class is invalid', { cause });
    this[isTaxClassInvalidErrorSymbol] = true;
    this.name = 'TaxClassInvalidError';
  }

  public static is(value: unknown): value is TaxClassInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxClassInvalidErrorSymbol in value &&
      value[isTaxClassInvalidErrorSymbol] === true
    );
  }
}
