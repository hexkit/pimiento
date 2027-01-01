import { type StockLocationAddress } from '../../domain/models/StockLocationAddress.js';

export interface StockLocationToCreate {
  address: StockLocationAddress;
  name: string;
  storeId: string;
}
