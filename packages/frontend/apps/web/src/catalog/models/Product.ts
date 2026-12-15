import { type LucideIcon } from 'lucide-react';

import { type CatalogTone } from './CatalogTone.ts';

export interface Product {
  detail: string;
  icon: LucideIcon;
  id: string;
  label?: string;
  name: string;
  priceInCents: number;
  tone: CatalogTone;
}
