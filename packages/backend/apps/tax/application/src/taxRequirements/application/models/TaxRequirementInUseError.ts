const isTaxRequirementInUseErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxRequirementInUseError',
);

export class TaxRequirementInUseError extends Error {
  public readonly [isTaxRequirementInUseErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax requirement is in use', { cause });
    this[isTaxRequirementInUseErrorSymbol] = true;
    this.name = 'TaxRequirementInUseError';
  }

  public static is(value: unknown): value is TaxRequirementInUseError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxRequirementInUseErrorSymbol in value &&
      value[isTaxRequirementInUseErrorSymbol] === true
    );
  }
}
