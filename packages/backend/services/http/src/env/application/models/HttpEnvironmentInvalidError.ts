export class HttpEnvironmentInvalidError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HttpEnvironmentInvalidError';
  }
}
