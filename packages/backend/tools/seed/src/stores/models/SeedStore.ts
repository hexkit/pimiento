import { type SeedFulfillmentSet } from '../../fulfillment/models/SeedFulfillmentSet.js';
import { type SeedPriceRegion } from '../../priceRegions/models/SeedPriceRegion.js';
import { type SeedCatalog } from '../../products/models/SeedCatalog.js';

export interface SeedStore {
  catalog: SeedCatalog;
  fulfillmentSets: readonly SeedFulfillmentSet[];
  managerEmails: readonly string[];
  name: string;
  priceRegions: readonly SeedPriceRegion[];
  shippingProfileNames: readonly string[];
}
