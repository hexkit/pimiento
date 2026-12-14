export class EmailAlreadyVerifiedError extends Error {
  constructor(cause?: unknown) {
    super('Email is already verified', { cause });
    this.name = 'EmailAlreadyVerifiedError';
  }
}
