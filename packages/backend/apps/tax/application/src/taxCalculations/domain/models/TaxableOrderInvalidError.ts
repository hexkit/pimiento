const isTaxableOrderInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxableOrderInvalidError',
);

export class TaxableOrderInvalidError extends Error {
  public readonly [isTaxableOrderInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Taxable order is invalid', { cause });
    this[isTaxableOrderInvalidErrorSymbol] = true;
    this.name = 'TaxableOrderInvalidError';
  }

  public static is(value: unknown): value is TaxableOrderInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxableOrderInvalidErrorSymbol in value &&
      value[isTaxableOrderInvalidErrorSymbol] === true
    );
  }
}
