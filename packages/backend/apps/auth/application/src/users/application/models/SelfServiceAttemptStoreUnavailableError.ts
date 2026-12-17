const isSelfServiceAttemptStoreUnavailableErrorSymbol: unique symbol =
  Symbol.for(
    '@pimiento/backend-auth-application/isSelfServiceAttemptStoreUnavailableError',
  );

export class SelfServiceAttemptStoreUnavailableError extends Error {
  public readonly [isSelfServiceAttemptStoreUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Self-service attempt store is unavailable', { cause });
    this[isSelfServiceAttemptStoreUnavailableErrorSymbol] = true;
    this.name = 'SelfServiceAttemptStoreUnavailableError';
  }

  public static is(
    value: unknown,
  ): value is SelfServiceAttemptStoreUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isSelfServiceAttemptStoreUnavailableErrorSymbol in value &&
      value[isSelfServiceAttemptStoreUnavailableErrorSymbol] === true
    );
  }
}
