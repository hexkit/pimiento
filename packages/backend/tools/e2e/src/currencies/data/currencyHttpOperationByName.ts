import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  createCurrencyOperation,
  deleteCurrencyOperation,
  listCurrenciesOperation,
  updateCurrencyOperation,
} from './currencyHttpOperations.js';

export const currencyHttpOperationByName: Readonly<
  Record<string, HttpOperation>
> = {
  'currency creation': createCurrencyOperation,
  'currency deletion': deleteCurrencyOperation,
  'currency list': listCurrenciesOperation,
  'currency renaming': updateCurrencyOperation,
};
