const isServiceZoneNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isServiceZoneNotFoundError',
);

export class ServiceZoneNotFoundError extends Error {
  public readonly [isServiceZoneNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Service zone not found', { cause });
    this[isServiceZoneNotFoundErrorSymbol] = true;
    this.name = 'ServiceZoneNotFoundError';
  }

  public static is(value: unknown): value is ServiceZoneNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isServiceZoneNotFoundErrorSymbol in value &&
      value[isServiceZoneNotFoundErrorSymbol] === true
    );
  }
}
