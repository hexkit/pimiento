import { type StockLocationAddress } from '@pimiento/backend-fulfillment-grpc';

export interface SeedStockLocation {
  address: StockLocationAddress;
  name: string;
}
