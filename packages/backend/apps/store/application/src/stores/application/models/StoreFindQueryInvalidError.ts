const isStoreFindQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isStoreFindQueryInvalidError',
);

export class StoreFindQueryInvalidError extends Error {
  public readonly [isStoreFindQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store find query is invalid', { cause });
    this[isStoreFindQueryInvalidErrorSymbol] = true;
    this.name = 'StoreFindQueryInvalidError';
  }

  public static is(value: unknown): value is StoreFindQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreFindQueryInvalidErrorSymbol in value &&
      value[isStoreFindQueryInvalidErrorSymbol] === true
    );
  }
}
