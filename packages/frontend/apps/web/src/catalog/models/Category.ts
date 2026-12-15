import { type LucideIcon } from 'lucide-react';

import { type CatalogTone } from './CatalogTone.ts';

export interface Category {
  description: string;
  icon: LucideIcon;
  name: string;
  tone: CatalogTone;
}
