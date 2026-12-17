const isMailServerUnavailableErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-mail/isMailServerUnavailableError',
);

export class MailServerUnavailableError extends Error {
  public readonly [isMailServerUnavailableErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Mail server is unavailable', { cause });
    this[isMailServerUnavailableErrorSymbol] = true;
    this.name = 'MailServerUnavailableError';
  }

  public static is(value: unknown): value is MailServerUnavailableError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isMailServerUnavailableErrorSymbol in value &&
      value[isMailServerUnavailableErrorSymbol] === true
    );
  }
}
