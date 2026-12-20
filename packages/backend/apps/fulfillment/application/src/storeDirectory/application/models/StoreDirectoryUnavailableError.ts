const isStoreDirectoryUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isStoreDirectoryUnavailableError',
);

export class StoreDirectoryUnavailableError extends Error {
  public readonly [isStoreDirectoryUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store directory is unavailable', { cause });
    this[isStoreDirectoryUnavailableErrorSymbol] = true;
    this.name = 'StoreDirectoryUnavailableError';
  }

  public static is(value: unknown): value is StoreDirectoryUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreDirectoryUnavailableErrorSymbol in value &&
      value[isStoreDirectoryUnavailableErrorSymbol] === true
    );
  }
}
