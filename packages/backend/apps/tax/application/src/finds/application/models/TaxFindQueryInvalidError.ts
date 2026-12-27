const isTaxFindQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isTaxFindQueryInvalidError',
);

export class TaxFindQueryInvalidError extends Error {
  public readonly [isTaxFindQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid tax find query', { cause });
    this[isTaxFindQueryInvalidErrorSymbol] = true;
    this.name = 'TaxFindQueryInvalidError';
  }

  public static is(value: unknown): value is TaxFindQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTaxFindQueryInvalidErrorSymbol in value &&
      value[isTaxFindQueryInvalidErrorSymbol] === true
    );
  }
}
