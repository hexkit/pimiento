export class AccessTokenInvalidError extends Error {
  constructor() {
    super('Access token is invalid');
    this.name = 'AccessTokenInvalidError';
  }
}
