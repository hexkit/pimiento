const isTaxRuleRankAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxRuleRankAlreadyUsedError',
);

export class TaxRuleRankAlreadyUsedError extends Error {
  public readonly [isTaxRuleRankAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax rule rank is already used', { cause });
    this[isTaxRuleRankAlreadyUsedErrorSymbol] = true;
    this.name = 'TaxRuleRankAlreadyUsedError';
  }

  public static is(value: unknown): value is TaxRuleRankAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxRuleRankAlreadyUsedErrorSymbol in value &&
      value[isTaxRuleRankAlreadyUsedErrorSymbol] === true
    );
  }
}
