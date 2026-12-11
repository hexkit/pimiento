export class CurrencyNotFoundError extends Error {
  constructor(cause: unknown) {
    super('Currency was not found', { cause });
    this.name = 'CurrencyNotFoundError';
  }
}
