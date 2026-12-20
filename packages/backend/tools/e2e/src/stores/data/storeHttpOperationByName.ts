import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  addStoreManagerOperation,
  listStoreManagersOperation,
  removeStoreManagerOperation,
} from './storeHttpOperations.js';

export const storeHttpOperationByName: Readonly<Record<string, HttpOperation>> =
  {
    'store manager addition': addStoreManagerOperation,
    'store manager list': listStoreManagersOperation,
    'store manager removal': removeStoreManagerOperation,
  };
