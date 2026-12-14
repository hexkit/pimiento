export class SelfServiceAttemptStoreUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Self-service attempt store is unavailable', { cause });
    this.name = 'SelfServiceAttemptStoreUnavailableError';
  }
}
