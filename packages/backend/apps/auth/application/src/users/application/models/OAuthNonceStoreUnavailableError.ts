export class OAuthNonceStoreUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('OAuth nonce store is unavailable', { cause });
    this.name = 'OAuthNonceStoreUnavailableError';
  }
}
