import { Store } from 'lucide-react';

import { type AdminSection } from '../models/AdminSection.ts';

export const adminSections: readonly AdminSection[] = [
  {
    description:
      'Create stores, delete them, and choose who manages each one by email.',
    href: '/admin/stores',
    icon: Store,
    name: 'Stores',
  },
];
