const isStorePersistenceUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isStorePersistenceUnavailableError',
);

export class StorePersistenceUnavailableError extends Error {
  public readonly [isStorePersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store persistence is unavailable', { cause });
    this[isStorePersistenceUnavailableErrorSymbol] = true;
    this.name = 'StorePersistenceUnavailableError';
  }

  public static is(value: unknown): value is StorePersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStorePersistenceUnavailableErrorSymbol in value &&
      value[isStorePersistenceUnavailableErrorSymbol] === true
    );
  }
}
