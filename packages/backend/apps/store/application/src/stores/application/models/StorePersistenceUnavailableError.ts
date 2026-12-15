export class StorePersistenceUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Store persistence is unavailable', { cause });
    this.name = 'StorePersistenceUnavailableError';
  }
}
