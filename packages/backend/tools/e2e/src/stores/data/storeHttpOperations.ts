import { type HttpOperation } from '../../http/models/HttpOperation.js';

export const addStoreManagerOperation: HttpOperation = {
  method: 'PUT',
  path: '/v1/stores/{storeId}/managers/{userId}',
};

export const createStoreOperation: HttpOperation = {
  method: 'POST',
  path: '/v1/stores',
};

export const deleteStoreOperation: HttpOperation = {
  method: 'DELETE',
  path: '/v1/stores/{storeId}',
};

export const findStoreOperation: HttpOperation = {
  method: 'GET',
  path: '/v1/stores/{storeId}',
};

export const listStoreManagersOperation: HttpOperation = {
  method: 'GET',
  path: '/v1/stores/{storeId}/managers',
};

export const searchStoresOperation: HttpOperation = {
  method: 'GET',
  path: '/v1/stores',
};

export const removeStoreManagerOperation: HttpOperation = {
  method: 'DELETE',
  path: '/v1/stores/{storeId}/managers/{userId}',
};
