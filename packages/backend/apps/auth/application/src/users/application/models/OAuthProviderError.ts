export class OAuthProviderError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, { cause });
    this.name = 'OAuthProviderError';
  }
}
