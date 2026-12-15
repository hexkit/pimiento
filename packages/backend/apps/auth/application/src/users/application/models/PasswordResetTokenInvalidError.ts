export class PasswordResetTokenInvalidError extends Error {
  constructor(cause?: unknown) {
    super('Password reset token is invalid', { cause });
    this.name = 'PasswordResetTokenInvalidError';
  }
}
