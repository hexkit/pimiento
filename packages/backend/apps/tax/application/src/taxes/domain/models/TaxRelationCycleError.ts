const isTaxRelationCycleErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxRelationCycleError',
);

export class TaxRelationCycleError extends Error {
  public readonly [isTaxRelationCycleErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax relations form a cycle', { cause });
    this[isTaxRelationCycleErrorSymbol] = true;
    this.name = 'TaxRelationCycleError';
  }

  public static is(value: unknown): value is TaxRelationCycleError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxRelationCycleErrorSymbol in value &&
      value[isTaxRelationCycleErrorSymbol] === true
    );
  }
}
