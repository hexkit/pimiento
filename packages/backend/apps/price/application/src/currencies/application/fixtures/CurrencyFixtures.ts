import { type Currency } from '../../domain/models/Currency.js';
import { type CurrencyToCreate } from '../models/CurrencyToCreate.js';
import { type CurrencyToUpdate } from '../models/CurrencyToUpdate.js';

export class CurrencyFixtures {
  static readonly #aboveMaximumDecimalDigits: number = 9;
  static readonly #fractionalDecimalDigits: number = 1.5;
  static readonly #maximumDecimalDigits: number = 8;
  static readonly #rejectedCodeLength: number = 2693;

  public static get any(): Currency {
    const fixture: Currency = {
      code: 'usd',
      decimal_digits: 2,
      id: '10000000-0000-4000-8000-000000000001',
      name: 'US Dollar',
      native_symbol: '$',
      symbol: '$',
    };

    return fixture;
  }

  public static get euro(): Currency {
    const fixture: Currency = {
      code: 'eur',
      decimal_digits: 2,
      id: '10000000-0000-4000-8000-000000000002',
      name: 'Euro',
      native_symbol: '€',
      symbol: '€',
    };

    return fixture;
  }

  public static get euroToCreate(): CurrencyToCreate {
    return CurrencyFixtures.#toCreate(CurrencyFixtures.euro);
  }

  public static get withCodeOfRejectedLength(): Currency {
    const fixture: Currency = {
      ...CurrencyFixtures.any,
      code: 'a'.repeat(CurrencyFixtures.#rejectedCodeLength),
    };

    return fixture;
  }

  public static get withCodeOfRejectedLengthToCreate(): CurrencyToCreate {
    return CurrencyFixtures.#toCreate(
      CurrencyFixtures.withCodeOfRejectedLength,
    );
  }

  public static get withCodeUppercase(): Currency {
    const fixture: Currency = {
      ...CurrencyFixtures.any,
      code: 'USD',
    };

    return fixture;
  }

  public static get withDecimalDigitsAboveMaximum(): Currency {
    const fixture: Currency = {
      ...CurrencyFixtures.any,
      decimal_digits: CurrencyFixtures.#aboveMaximumDecimalDigits,
    };

    return fixture;
  }

  public static get withDecimalDigitsAboveMaximumToCreate(): CurrencyToCreate {
    const fixture: CurrencyToCreate = {
      ...CurrencyFixtures.withSubmittedValuesToCreate,
      decimal_digits: CurrencyFixtures.#aboveMaximumDecimalDigits,
    };

    return fixture;
  }

  public static get withDecimalDigitsAboveMaximumToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      ...CurrencyFixtures.withSubmittedValuesToUpdate,
      decimal_digits: CurrencyFixtures.#aboveMaximumDecimalDigits,
    };

    return fixture;
  }

  public static get withDecimalDigitsFractionalToCreate(): CurrencyToCreate {
    const fixture: CurrencyToCreate = {
      ...CurrencyFixtures.withSubmittedValuesToCreate,
      decimal_digits: CurrencyFixtures.#fractionalDecimalDigits,
    };

    return fixture;
  }

  public static get withDecimalDigitsFractionalToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      ...CurrencyFixtures.withSubmittedValuesToUpdate,
      decimal_digits: CurrencyFixtures.#fractionalDecimalDigits,
    };

    return fixture;
  }

  public static get withDecimalDigitsMaximum(): Currency {
    const fixture: Currency = {
      ...CurrencyFixtures.any,
      decimal_digits: CurrencyFixtures.#maximumDecimalDigits,
    };

    return fixture;
  }

  public static get withDecimalDigitsMaximumToCreate(): CurrencyToCreate {
    return CurrencyFixtures.#toCreate(
      CurrencyFixtures.withDecimalDigitsMaximum,
    );
  }

  public static get withDecimalDigitsMaximumToUpdate(): CurrencyToUpdate {
    return CurrencyFixtures.#toUpdate(
      CurrencyFixtures.withDecimalDigitsMaximum,
    );
  }

  public static get withDecimalDigitsNegativeToCreate(): CurrencyToCreate {
    const fixture: CurrencyToCreate = {
      ...CurrencyFixtures.withSubmittedValuesToCreate,
      decimal_digits: -1,
    };

    return fixture;
  }

  public static get withDecimalDigitsNegativeToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      ...CurrencyFixtures.withSubmittedValuesToUpdate,
      decimal_digits: -1,
    };

    return fixture;
  }

  public static get withDecimalDigitsZero(): Currency {
    const fixture: Currency = {
      ...CurrencyFixtures.any,
      decimal_digits: 0,
    };

    return fixture;
  }

  public static get withDecimalDigitsZeroToCreate(): CurrencyToCreate {
    return CurrencyFixtures.#toCreate(CurrencyFixtures.withDecimalDigitsZero);
  }

  public static get withDecimalDigitsZeroToUpdate(): CurrencyToUpdate {
    return CurrencyFixtures.#toUpdate(CurrencyFixtures.withDecimalDigitsZero);
  }

  public static get withEmptyCode(): Currency {
    const fixture: Currency = {
      ...CurrencyFixtures.any,
      code: '',
    };

    return fixture;
  }

  public static get withEmptyNameToCreate(): CurrencyToCreate {
    const fixture: CurrencyToCreate = {
      ...CurrencyFixtures.withSubmittedValuesToCreate,
      name: '',
    };

    return fixture;
  }

  public static get withEmptyNameToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      ...CurrencyFixtures.withSubmittedValuesToUpdate,
      name: '',
    };

    return fixture;
  }

  public static get withEmptyNativeSymbolToCreate(): CurrencyToCreate {
    const fixture: CurrencyToCreate = {
      ...CurrencyFixtures.withSubmittedValuesToCreate,
      native_symbol: '',
    };

    return fixture;
  }

  public static get withEmptyNativeSymbolToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      ...CurrencyFixtures.withSubmittedValuesToUpdate,
      native_symbol: '',
    };

    return fixture;
  }

  public static get withEmptySymbolToCreate(): CurrencyToCreate {
    const fixture: CurrencyToCreate = {
      ...CurrencyFixtures.withSubmittedValuesToCreate,
      symbol: '',
    };

    return fixture;
  }

  public static get withEmptySymbolToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      ...CurrencyFixtures.withSubmittedValuesToUpdate,
      symbol: '',
    };

    return fixture;
  }

  public static get withNoValuesToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      code: CurrencyFixtures.any.code,
    };

    return fixture;
  }

  public static get withOnlyNameToUpdate(): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      code: CurrencyFixtures.any.code,
      name: CurrencyFixtures.any.name,
    };

    return fixture;
  }

  public static get withSubmittedValuesToCreate(): CurrencyToCreate {
    return CurrencyFixtures.#toCreate(CurrencyFixtures.any);
  }

  public static get withSubmittedValuesToUpdate(): CurrencyToUpdate {
    return CurrencyFixtures.#toUpdate(CurrencyFixtures.any);
  }

  static #toCreate(currency: Currency): CurrencyToCreate {
    const fixture: CurrencyToCreate = {
      code: currency.code,
      decimal_digits: currency.decimal_digits,
      name: currency.name,
      native_symbol: currency.native_symbol,
      symbol: currency.symbol,
    };

    return fixture;
  }

  static #toUpdate(currency: Currency): CurrencyToUpdate {
    const fixture: CurrencyToUpdate = {
      code: currency.code,
      decimal_digits: currency.decimal_digits,
      name: currency.name,
      native_symbol: currency.native_symbol,
      symbol: currency.symbol,
    };

    return fixture;
  }
}
