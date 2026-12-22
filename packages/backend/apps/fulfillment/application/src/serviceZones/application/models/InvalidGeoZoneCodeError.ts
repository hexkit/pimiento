const isInvalidGeoZoneCodeErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-fulfillment-application/isInvalidGeoZoneCodeError',
);

export class InvalidGeoZoneCodeError extends Error {
  public readonly [isInvalidGeoZoneCodeErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Invalid geo zone code', { cause });
    this[isInvalidGeoZoneCodeErrorSymbol] = true;
    this.name = 'InvalidGeoZoneCodeError';
  }

  public static is(value: unknown): value is InvalidGeoZoneCodeError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isInvalidGeoZoneCodeErrorSymbol in value &&
      value[isInvalidGeoZoneCodeErrorSymbol] === true
    );
  }
}
