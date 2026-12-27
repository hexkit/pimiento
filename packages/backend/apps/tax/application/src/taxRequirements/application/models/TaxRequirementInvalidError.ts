const isTaxRequirementInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxRequirementInvalidError',
);

export class TaxRequirementInvalidError extends Error {
  public readonly [isTaxRequirementInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax requirement is invalid', { cause });
    this[isTaxRequirementInvalidErrorSymbol] = true;
    this.name = 'TaxRequirementInvalidError';
  }

  public static is(value: unknown): value is TaxRequirementInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxRequirementInvalidErrorSymbol in value &&
      value[isTaxRequirementInvalidErrorSymbol] === true
    );
  }
}
