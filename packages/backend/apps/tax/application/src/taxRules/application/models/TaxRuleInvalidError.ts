const isTaxRuleInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxRuleInvalidError',
);

export class TaxRuleInvalidError extends Error {
  public readonly [isTaxRuleInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax rule is invalid', { cause });
    this[isTaxRuleInvalidErrorSymbol] = true;
    this.name = 'TaxRuleInvalidError';
  }

  public static is(value: unknown): value is TaxRuleInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxRuleInvalidErrorSymbol in value &&
      value[isTaxRuleInvalidErrorSymbol] === true
    );
  }
}
