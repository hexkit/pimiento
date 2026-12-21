const isStoreSearchQueryInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isStoreSearchQueryInvalidError',
);

export class StoreSearchQueryInvalidError extends Error {
  public readonly [isStoreSearchQueryInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store search query is invalid', { cause });
    this[isStoreSearchQueryInvalidErrorSymbol] = true;
    this.name = 'StoreSearchQueryInvalidError';
  }

  public static is(value: unknown): value is StoreSearchQueryInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreSearchQueryInvalidErrorSymbol in value &&
      value[isStoreSearchQueryInvalidErrorSymbol] === true
    );
  }
}
