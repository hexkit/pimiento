import { type StockLocationAddress } from '../../domain/models/StockLocationAddress.js';

export interface CreateStockLocationCommand {
  address: StockLocationAddress;
  id: string;
  name: string;
  storeId: string;
}
