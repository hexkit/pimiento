export class OAuthIssuerAlreadyLinkedError extends Error {
  constructor(cause?: unknown) {
    super('User already has an identity at that OAuth issuer', { cause });
    this.name = 'OAuthIssuerAlreadyLinkedError';
  }
}
