import { type StoreSubsection } from '../../stores/models/StoreSubsection.ts';

export const productSections: readonly StoreSubsection[] = [
  { label: 'Products', segment: 'products' },
  { label: 'Options', segment: 'products/options' },
  { label: 'Categories', segment: 'products/categories' },
  { label: 'Tags', segment: 'products/tags' },
  { label: 'Types', segment: 'products/types' },
];
