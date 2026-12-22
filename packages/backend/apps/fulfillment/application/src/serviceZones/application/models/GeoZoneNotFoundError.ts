const isGeoZoneNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isGeoZoneNotFoundError',
);

export class GeoZoneNotFoundError extends Error {
  public readonly [isGeoZoneNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Geo zone not found', { cause });
    this[isGeoZoneNotFoundErrorSymbol] = true;
    this.name = 'GeoZoneNotFoundError';
  }

  public static is(value: unknown): value is GeoZoneNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isGeoZoneNotFoundErrorSymbol in value &&
      value[isGeoZoneNotFoundErrorSymbol] === true
    );
  }
}
