const isUserDirectoryUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isUserDirectoryUnavailableError',
);

export class UserDirectoryUnavailableError extends Error {
  public readonly [isUserDirectoryUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('User directory is unavailable', { cause });
    this[isUserDirectoryUnavailableErrorSymbol] = true;
    this.name = 'UserDirectoryUnavailableError';
  }

  public static is(value: unknown): value is UserDirectoryUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isUserDirectoryUnavailableErrorSymbol in value &&
      value[isUserDirectoryUnavailableErrorSymbol] === true
    );
  }
}
