const isTaxMessageInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-grcp/isTaxMessageInvalidError',
);

/** A message without a field it needs, or with an enum value nobody set. */
export class TaxMessageInvalidError extends Error {
  public readonly [isTaxMessageInvalidErrorSymbol]: true;

  constructor() {
    super('Tax message is invalid');
    this[isTaxMessageInvalidErrorSymbol] = true;
    this.name = 'TaxMessageInvalidError';
  }

  public static is(value: unknown): value is TaxMessageInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxMessageInvalidErrorSymbol in value &&
      value[isTaxMessageInvalidErrorSymbol] === true
    );
  }
}
