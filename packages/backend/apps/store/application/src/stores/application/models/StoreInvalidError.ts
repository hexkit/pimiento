export class StoreInvalidError extends Error {
  constructor(cause?: unknown) {
    super('Store is invalid', { cause });
    this.name = 'StoreInvalidError';
  }
}
