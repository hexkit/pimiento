export class CurrencyCodeAlreadyUsedError extends Error {
  constructor(cause: unknown) {
    super('Currency code is already used', { cause });
    this.name = 'CurrencyCodeAlreadyUsedError';
  }
}
