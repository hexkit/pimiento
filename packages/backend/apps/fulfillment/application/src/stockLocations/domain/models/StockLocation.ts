import { type StockLocationAddress } from './StockLocationAddress.js';

export interface StockLocation {
  address: StockLocationAddress;
  createdAt: Date;
  id: string;
  name: string;
  storeId: string;
  updatedAt: Date;
}
