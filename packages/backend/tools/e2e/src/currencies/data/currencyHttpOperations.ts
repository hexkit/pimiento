import { type HttpOperation } from '../../http/models/HttpOperation.js';

const CURRENCIES_PATH: string = '/v1/currencies';
const CURRENCY_PATH: string = `${CURRENCIES_PATH}/{currencyCode}`;

export const createCurrencyOperation: HttpOperation = {
  method: 'POST',
  path: CURRENCIES_PATH,
};

export const deleteCurrencyOperation: HttpOperation = {
  method: 'DELETE',
  path: CURRENCY_PATH,
};

export const listCurrenciesOperation: HttpOperation = {
  method: 'GET',
  path: CURRENCIES_PATH,
};

export const updateCurrencyOperation: HttpOperation = {
  method: 'PATCH',
  path: CURRENCY_PATH,
};
