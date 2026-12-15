export class StoreNameAlreadyUsedError extends Error {
  constructor(cause?: unknown) {
    super('Store name is already used', { cause });
    this.name = 'StoreNameAlreadyUsedError';
  }
}
