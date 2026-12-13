export class OAuthIdentityAlreadyUsedError extends Error {
  constructor(cause?: unknown) {
    super('OAuth identity is already used', { cause });
    this.name = 'OAuthIdentityAlreadyUsedError';
  }
}
