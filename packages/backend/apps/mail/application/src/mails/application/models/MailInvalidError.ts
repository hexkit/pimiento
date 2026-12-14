export class MailInvalidError extends Error {
  constructor(cause?: unknown) {
    super('Mail is invalid', { cause });
    this.name = 'MailInvalidError';
  }
}
