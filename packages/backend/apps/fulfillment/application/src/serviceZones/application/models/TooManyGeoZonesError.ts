const isTooManyGeoZonesErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isTooManyGeoZonesError',
);

export class TooManyGeoZonesError extends Error {
  public readonly [isTooManyGeoZonesErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Too many geo zones', { cause });
    this[isTooManyGeoZonesErrorSymbol] = true;
    this.name = 'TooManyGeoZonesError';
  }

  public static is(value: unknown): value is TooManyGeoZonesError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTooManyGeoZonesErrorSymbol in value &&
      value[isTooManyGeoZonesErrorSymbol] === true
    );
  }
}
