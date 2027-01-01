import { type StockLocationAddress } from '../../domain/models/StockLocationAddress.js';

/** A field left undefined is unchanged. An address replaces the whole address. */
export interface StockLocationToUpdate {
  address?: StockLocationAddress | undefined;
  id: string;
  name?: string | undefined;
  storeId: string;
}
