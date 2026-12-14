export class MailServerUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Mail server is unavailable', { cause });
    this.name = 'MailServerUnavailableError';
  }
}
