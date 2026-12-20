const isStoreNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isStoreNotFoundError',
);

export class StoreNotFoundError extends Error {
  public readonly [isStoreNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store not found', { cause });
    this[isStoreNotFoundErrorSymbol] = true;
    this.name = 'StoreNotFoundError';
  }

  public static is(value: unknown): value is StoreNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreNotFoundErrorSymbol in value &&
      value[isStoreNotFoundErrorSymbol] === true
    );
  }
}
