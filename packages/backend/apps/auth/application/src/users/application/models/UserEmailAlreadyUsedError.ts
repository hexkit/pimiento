export class UserEmailAlreadyUsedError extends Error {
  constructor(cause?: unknown) {
    super('User email is already used', { cause });
    this.name = 'UserEmailAlreadyUsedError';
  }
}
