export class AccessForbiddenError extends Error {
  constructor() {
    super('Access is forbidden');
    this.name = 'AccessForbiddenError';
  }
}
