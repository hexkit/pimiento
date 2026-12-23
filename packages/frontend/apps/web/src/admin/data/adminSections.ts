import { Store } from 'lucide-react';

import { type AdminSection } from '../models/AdminSection.ts';

export const adminSections: readonly AdminSection[] = [
  {
    description:
      'Create stores, delete them, choose who manages each one, and set up their fulfillment sets and shipping profiles.',
    href: '/admin/stores',
    icon: Store,
    name: 'Stores',
  },
];
