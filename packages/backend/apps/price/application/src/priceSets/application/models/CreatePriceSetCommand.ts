import { type CreatePriceCommand } from './CreatePriceCommand.js';

export interface CreatePriceSetCommand {
  id: string;
  prices: readonly CreatePriceCommand[];
}
