export class MailRejectedError extends Error {
  constructor(cause?: unknown) {
    super('Mail was rejected', { cause });
    this.name = 'MailRejectedError';
  }
}
