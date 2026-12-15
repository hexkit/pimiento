export class SessionStoreUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Session store is unavailable', { cause });
    this.name = 'SessionStoreUnavailableError';
  }
}
