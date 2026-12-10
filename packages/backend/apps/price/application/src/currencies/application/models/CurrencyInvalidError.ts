export class CurrencyInvalidError extends Error {
  constructor() {
    super('Currency is invalid');
    this.name = 'CurrencyInvalidError';
  }
}
