export class EmailVerificationTokenInvalidError extends Error {
  constructor(cause?: unknown) {
    super('Email verification token is invalid', { cause });
    this.name = 'EmailVerificationTokenInvalidError';
  }
}
