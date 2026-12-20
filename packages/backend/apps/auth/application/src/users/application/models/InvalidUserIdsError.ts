const isInvalidUserIdsErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isInvalidUserIdsError',
);

export class InvalidUserIdsError extends Error {
  public readonly [isInvalidUserIdsErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User identifier list is invalid', { cause });
    this[isInvalidUserIdsErrorSymbol] = true;
    this.name = 'InvalidUserIdsError';
  }

  public static is(value: unknown): value is InvalidUserIdsError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isInvalidUserIdsErrorSymbol in value &&
      value[isInvalidUserIdsErrorSymbol] === true
    );
  }
}
