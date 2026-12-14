export class EmailNotVerifiedError extends Error {
  constructor(cause?: unknown) {
    super('Email is not verified', { cause });
    this.name = 'EmailNotVerifiedError';
  }
}
