const isStoreEntityRefPersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-fulfillment-application/isStoreEntityRefPersistenceUnavailableError',
  );

export class StoreEntityRefPersistenceUnavailableError extends Error {
  public readonly [isStoreEntityRefPersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store entity reference persistence is unavailable', { cause });
    this[isStoreEntityRefPersistenceUnavailableErrorSymbol] = true;
    this.name = 'StoreEntityRefPersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is StoreEntityRefPersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreEntityRefPersistenceUnavailableErrorSymbol in value &&
      value[isStoreEntityRefPersistenceUnavailableErrorSymbol] === true
    );
  }
}
