import { type CreatePriceRegionCountryCommand } from './CreatePriceRegionCountryCommand.js';

export interface CreatePriceRegionCommand {
  countries: readonly CreatePriceRegionCountryCommand[];
  currencyCode: string;
  id: string;
  name: string;
  storeId: string;
}
