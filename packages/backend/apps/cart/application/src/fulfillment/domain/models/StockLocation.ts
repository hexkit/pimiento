import { type StockLocationAddress } from './StockLocationAddress.js';

export interface StockLocation {
  readonly address: StockLocationAddress;
  readonly id: string;
}
