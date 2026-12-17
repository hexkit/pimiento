const isTooManyAttemptsErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-auth-application/isTooManyAttemptsError',
);

export class TooManyAttemptsError extends Error {
  public readonly [isTooManyAttemptsErrorSymbol]: true;
  public readonly retryAfterSeconds: number;

  constructor(retryAfterSeconds: number) {
    super('Too many attempts');
    this[isTooManyAttemptsErrorSymbol] = true;
    this.name = 'TooManyAttemptsError';
    this.retryAfterSeconds = retryAfterSeconds;
  }

  public static is(value: unknown): value is TooManyAttemptsError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isTooManyAttemptsErrorSymbol in value &&
      value[isTooManyAttemptsErrorSymbol] === true
    );
  }
}
