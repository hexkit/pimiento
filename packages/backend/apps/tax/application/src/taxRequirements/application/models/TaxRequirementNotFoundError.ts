const isTaxRequirementNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxRequirementNotFoundError',
);

export class TaxRequirementNotFoundError extends Error {
  public readonly [isTaxRequirementNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax requirement not found', { cause });
    this[isTaxRequirementNotFoundErrorSymbol] = true;
    this.name = 'TaxRequirementNotFoundError';
  }

  public static is(value: unknown): value is TaxRequirementNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxRequirementNotFoundErrorSymbol in value &&
      value[isTaxRequirementNotFoundErrorSymbol] === true
    );
  }
}
