import { type PriceToCreate } from './PriceToCreate.js';

export interface PriceSetToUpdate {
  id: string;
  prices: readonly PriceToCreate[];
}
