export class AuthenticationFailedError extends Error {
  constructor(cause?: unknown) {
    super('Authentication failed', { cause });
    this.name = 'AuthenticationFailedError';
  }
}
