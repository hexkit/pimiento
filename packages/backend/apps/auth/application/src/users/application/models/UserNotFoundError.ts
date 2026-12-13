export class UserNotFoundError extends Error {
  constructor(cause?: unknown) {
    super('User was not found', { cause });
    this.name = 'UserNotFoundError';
  }
}
