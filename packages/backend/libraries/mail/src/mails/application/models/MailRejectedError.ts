const isMailRejectedErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-mail/isMailRejectedError',
);

export class MailRejectedError extends Error {
  public readonly [isMailRejectedErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Mail was rejected', { cause });
    this[isMailRejectedErrorSymbol] = true;
    this.name = 'MailRejectedError';
  }

  public static is(value: unknown): value is MailRejectedError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isMailRejectedErrorSymbol in value &&
      value[isMailRejectedErrorSymbol] === true
    );
  }
}
