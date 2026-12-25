import { type SeedProduct } from './SeedProduct.js';
import { type SeedProductCategory } from './SeedProductCategory.js';
import { type SeedProductOption } from './SeedProductOption.js';

export interface SeedCatalog {
  categories: readonly SeedProductCategory[];
  products: readonly SeedProduct[];
  sharedOptions: readonly SeedProductOption[];
  tags: readonly string[];
  types: readonly string[];
}
