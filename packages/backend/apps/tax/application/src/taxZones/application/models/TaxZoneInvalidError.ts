const isTaxZoneInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxZoneInvalidError',
);

export class TaxZoneInvalidError extends Error {
  public readonly [isTaxZoneInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax zone is invalid', { cause });
    this[isTaxZoneInvalidErrorSymbol] = true;
    this.name = 'TaxZoneInvalidError';
  }

  public static is(value: unknown): value is TaxZoneInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxZoneInvalidErrorSymbol in value &&
      value[isTaxZoneInvalidErrorSymbol] === true
    );
  }
}
