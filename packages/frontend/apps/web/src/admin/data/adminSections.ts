import { Coins, Store } from 'lucide-react';

import { type AdminSection } from '../models/AdminSection.ts';

export const adminSections: readonly AdminSection[] = [
  {
    description:
      'Create stores, delete them, choose who manages each one, and set up their fulfillment sets, shipping profiles and shipping options.',
    href: '/admin/stores',
    icon: Store,
    name: 'Stores',
  },
  {
    description:
      'Add the currencies that prices can use, change them, and delete the ones no price uses.',
    href: '/admin/currencies',
    icon: Coins,
    name: 'Currencies',
  },
];
