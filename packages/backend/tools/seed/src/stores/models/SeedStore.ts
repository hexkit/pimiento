import { type SeedFulfillmentSet } from '../../fulfillment/models/SeedFulfillmentSet.js';
import { type SeedStockLocation } from '../../fulfillment/models/SeedStockLocation.js';
import { type SeedPriceRegion } from '../../priceRegions/models/SeedPriceRegion.js';
import { type SeedCatalog } from '../../products/models/SeedCatalog.js';
import { type SeedTaxSetup } from '../../taxes/models/SeedTaxSetup.js';

export interface SeedStore {
  catalog: SeedCatalog;
  fulfillmentSets: readonly SeedFulfillmentSet[];
  managerEmails: readonly string[];
  name: string;
  priceRegions: readonly SeedPriceRegion[];
  shippingProfileNames: readonly string[];
  stockLocations: readonly SeedStockLocation[];
  taxSetup: SeedTaxSetup;
}
