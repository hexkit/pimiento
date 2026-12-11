export class CurrencySymbolAlreadyUsedError extends Error {
  constructor(cause: unknown) {
    super('Currency symbol is already used', { cause });
    this.name = 'CurrencySymbolAlreadyUsedError';
  }
}
