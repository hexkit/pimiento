export class AccessTokenStoreUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Access token store is unavailable', { cause });
    this.name = 'AccessTokenStoreUnavailableError';
  }
}
