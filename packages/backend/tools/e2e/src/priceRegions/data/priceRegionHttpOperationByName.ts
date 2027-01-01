import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  createPriceRegionOperation,
  deletePriceRegionOperation,
  readStoreCountriesOperation,
  searchPriceRegionsOperation,
  updatePriceRegionOperation,
} from './priceRegionHttpOperations.js';

export const priceRegionHttpOperationByName: Readonly<
  Record<string, HttpOperation>
> = {
  'price region creation': createPriceRegionOperation,
  'price region deletion': deletePriceRegionOperation,
  'price region search': searchPriceRegionsOperation,
  'price region update': updatePriceRegionOperation,
  'store country read': readStoreCountriesOperation,
};
