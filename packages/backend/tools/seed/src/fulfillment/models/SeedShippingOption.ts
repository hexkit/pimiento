import { type SeedCentsByCurrency } from '../../prices/models/SeedCentsByCurrency.js';

export interface SeedShippingOption {
  centsByCurrency: SeedCentsByCurrency;
  name: string;
  shippingProfileName: string;
}
