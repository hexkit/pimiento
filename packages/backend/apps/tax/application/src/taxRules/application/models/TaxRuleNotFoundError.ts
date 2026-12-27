const isTaxRuleNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxRuleNotFoundError',
);

export class TaxRuleNotFoundError extends Error {
  public readonly [isTaxRuleNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Tax rule not found', { cause });
    this[isTaxRuleNotFoundErrorSymbol] = true;
    this.name = 'TaxRuleNotFoundError';
  }

  public static is(value: unknown): value is TaxRuleNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxRuleNotFoundErrorSymbol in value &&
      value[isTaxRuleNotFoundErrorSymbol] === true
    );
  }
}
