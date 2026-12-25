import { type ProductSection } from '../models/ProductSection.ts';

export const productSections: readonly ProductSection[] = [
  { label: 'Products', segment: 'products' },
  { label: 'Options', segment: 'products/options' },
  { label: 'Categories', segment: 'products/categories' },
  { label: 'Tags', segment: 'products/tags' },
  { label: 'Types', segment: 'products/types' },
];
