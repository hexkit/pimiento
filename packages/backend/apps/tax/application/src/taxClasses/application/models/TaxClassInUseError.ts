const isTaxClassInUseErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxClassInUseError',
);

export class TaxClassInUseError extends Error {
  public readonly [isTaxClassInUseErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax class is in use', { cause });
    this[isTaxClassInUseErrorSymbol] = true;
    this.name = 'TaxClassInUseError';
  }

  public static is(value: unknown): value is TaxClassInUseError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxClassInUseErrorSymbol in value &&
      value[isTaxClassInUseErrorSymbol] === true
    );
  }
}
