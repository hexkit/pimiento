import { type HttpOperation } from '../../http/models/HttpOperation.js';

const PRICE_REGIONS_PATH: string = '/v1/stores/{storeId}/price-regions';
const PRICE_REGION_PATH: string = `${PRICE_REGIONS_PATH}/{priceRegionId}`;

export const createPriceRegionOperation: HttpOperation = {
  method: 'POST',
  path: PRICE_REGIONS_PATH,
};

export const deletePriceRegionOperation: HttpOperation = {
  method: 'DELETE',
  path: PRICE_REGION_PATH,
};

export const readStoreCountriesOperation: HttpOperation = {
  method: 'GET',
  path: '/v1/stores/{storeId}/countries',
};

export const searchPriceRegionsOperation: HttpOperation = {
  method: 'GET',
  path: PRICE_REGIONS_PATH,
};

export const updatePriceRegionOperation: HttpOperation = {
  method: 'PATCH',
  path: PRICE_REGION_PATH,
};
