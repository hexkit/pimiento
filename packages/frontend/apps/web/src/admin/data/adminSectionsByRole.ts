import { Coins, Store } from 'lucide-react';

import { type AdministrationRole } from '../models/AdministrationRole.ts';
import { type AdminSection } from '../models/AdminSection.ts';

export const adminSectionsByRole: Readonly<
  Record<AdministrationRole, readonly AdminSection[]>
> = {
  admin: [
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
  ],
  'store-manager': [
    {
      description:
        'Set up the products, fulfillment sets, shipping profiles and price regions of the stores you manage.',
      href: '/admin/stores',
      icon: Store,
      name: 'Stores',
    },
  ],
};
