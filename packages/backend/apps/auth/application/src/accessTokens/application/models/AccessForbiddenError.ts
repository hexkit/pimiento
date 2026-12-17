const isAccessForbiddenErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isAccessForbiddenError',
);

export class AccessForbiddenError extends Error {
  public readonly [isAccessForbiddenErrorSymbol]: true;

  constructor() {
    super('Access is forbidden');
    this[isAccessForbiddenErrorSymbol] = true;
    this.name = 'AccessForbiddenError';
  }

  public static is(value: unknown): value is AccessForbiddenError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isAccessForbiddenErrorSymbol in value &&
      value[isAccessForbiddenErrorSymbol] === true
    );
  }
}
