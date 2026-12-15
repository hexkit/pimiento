export class StoreNotFoundError extends Error {
  constructor(cause?: unknown) {
    super('Store was not found', { cause });
    this.name = 'StoreNotFoundError';
  }
}
