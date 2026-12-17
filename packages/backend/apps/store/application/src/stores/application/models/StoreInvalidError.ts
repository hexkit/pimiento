const isStoreInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isStoreInvalidError',
);

export class StoreInvalidError extends Error {
  public readonly [isStoreInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store is invalid', { cause });
    this[isStoreInvalidErrorSymbol] = true;
    this.name = 'StoreInvalidError';
  }

  public static is(value: unknown): value is StoreInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreInvalidErrorSymbol in value &&
      value[isStoreInvalidErrorSymbol] === true
    );
  }
}
