import { type ProductStatus } from '@pimiento/backend-product-grpc';

import { type SeedCentsByCurrency } from '../../prices/models/SeedCentsByCurrency.js';
import { type SeedProductOption } from './SeedProductOption.js';

export interface SeedProduct {
  categoryHandles: readonly string[];
  centsByCurrency: SeedCentsByCurrency;
  description: string;
  exclusiveOptions: readonly SeedProductOption[];
  handle: string;
  material: string;
  originCountry: string;
  sharedOptions: readonly SeedProductOption[];
  shippingProfileName: string;
  skuPrefix: string;
  status: ProductStatus;
  subtitle: string;
  tags: readonly string[];
  title: string;
  type: string;
  weight: number;
}
