const isTaxZoneInUseErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxZoneInUseError',
);

export class TaxZoneInUseError extends Error {
  public readonly [isTaxZoneInUseErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax zone is in use', { cause });
    this[isTaxZoneInUseErrorSymbol] = true;
    this.name = 'TaxZoneInUseError';
  }

  public static is(value: unknown): value is TaxZoneInUseError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxZoneInUseErrorSymbol in value &&
      value[isTaxZoneInUseErrorSymbol] === true
    );
  }
}
