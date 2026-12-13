export class UserInvalidError extends Error {
  constructor(cause?: unknown) {
    super('User is invalid', { cause });
    this.name = 'UserInvalidError';
  }
}
