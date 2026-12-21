import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  addStoreManagerOperation,
  createStoreOperation,
  deleteStoreOperation,
  listStoreManagersOperation,
  removeStoreManagerOperation,
  searchStoresOperation,
} from './storeHttpOperations.js';

export const storeHttpOperationByName: Readonly<Record<string, HttpOperation>> =
  {
    'store creation': createStoreOperation,
    'store deletion': deleteStoreOperation,
    'store list': searchStoresOperation,
    'store manager addition': addStoreManagerOperation,
    'store manager list': listStoreManagersOperation,
    'store manager removal': removeStoreManagerOperation,
    'store search': searchStoresOperation,
  };
