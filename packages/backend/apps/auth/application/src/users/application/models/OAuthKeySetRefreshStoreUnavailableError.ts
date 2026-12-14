export class OAuthKeySetRefreshStoreUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('OAuth key set refresh store is unavailable', { cause });
    this.name = 'OAuthKeySetRefreshStoreUnavailableError';
  }
}
