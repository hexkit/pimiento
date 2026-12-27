const isTaxZoneNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxZoneNotFoundError',
);

export class TaxZoneNotFoundError extends Error {
  public readonly [isTaxZoneNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax zone not found', { cause });
    this[isTaxZoneNotFoundErrorSymbol] = true;
    this.name = 'TaxZoneNotFoundError';
  }

  public static is(value: unknown): value is TaxZoneNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxZoneNotFoundErrorSymbol in value &&
      value[isTaxZoneNotFoundErrorSymbol] === true
    );
  }
}
