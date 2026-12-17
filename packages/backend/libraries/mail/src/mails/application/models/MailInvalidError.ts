const isMailInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-mail/isMailInvalidError',
);

export class MailInvalidError extends Error {
  public readonly [isMailInvalidErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Mail is invalid', { cause });
    this[isMailInvalidErrorSymbol] = true;
    this.name = 'MailInvalidError';
  }

  public static is(value: unknown): value is MailInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isMailInvalidErrorSymbol in value &&
      value[isMailInvalidErrorSymbol] === true
    );
  }
}
