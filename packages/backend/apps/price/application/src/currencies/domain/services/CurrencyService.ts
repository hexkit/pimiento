export class CurrencyService {
  readonly #maximumDecimalDigits: number = 8;

  public isValidCode(code: string): boolean {
    return /^[a-z]{1,32}$/.test(code);
  }

  public isValidDecimalDigits(decimalDigits: number): boolean {
    return (
      Number.isInteger(decimalDigits) &&
      decimalDigits >= 0 &&
      decimalDigits <= this.#maximumDecimalDigits
    );
  }
}
