const isStoreNameAlreadyUsedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isStoreNameAlreadyUsedError',
);

export class StoreNameAlreadyUsedError extends Error {
  public readonly [isStoreNameAlreadyUsedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store name is already used', { cause });
    this[isStoreNameAlreadyUsedErrorSymbol] = true;
    this.name = 'StoreNameAlreadyUsedError';
  }

  public static is(value: unknown): value is StoreNameAlreadyUsedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreNameAlreadyUsedErrorSymbol in value &&
      value[isStoreNameAlreadyUsedErrorSymbol] === true
    );
  }
}
