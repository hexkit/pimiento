const isServiceZonePersistenceUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-fulfillment-application/isServiceZonePersistenceUnavailableError',
  );

export class ServiceZonePersistenceUnavailableError extends Error {
  public readonly [isServiceZonePersistenceUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Service zone persistence is unavailable', { cause });
    this[isServiceZonePersistenceUnavailableErrorSymbol] = true;
    this.name = 'ServiceZonePersistenceUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is ServiceZonePersistenceUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isServiceZonePersistenceUnavailableErrorSymbol in value &&
      value[isServiceZonePersistenceUnavailableErrorSymbol] === true
    );
  }
}
