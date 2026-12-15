import {
  Carrot,
  Coffee,
  CookingPot,
  Croissant,
  Gift,
  Wheat,
} from 'lucide-react';

import { type Category } from '../models/Category.ts';

export const categories: readonly Category[] = [
  {
    description: 'Seasonal fruit and vegetables',
    icon: Carrot,
    name: 'Fresh produce',
    tone: 'lime',
  },
  {
    description: 'Baked every morning',
    icon: Croissant,
    name: 'Bakery',
    tone: 'amber',
  },
  {
    description: 'Grains, oils and spices',
    icon: Wheat,
    name: 'Pantry',
    tone: 'stone',
  },
  {
    description: 'Small roasters, loose leaf',
    icon: Coffee,
    name: 'Coffee & tea',
    tone: 'pepper',
  },
  {
    description: 'Tools for everyday cooking',
    icon: CookingPot,
    name: 'Kitchen',
    tone: 'purple',
  },
  {
    description: 'Hampers for every occasion',
    icon: Gift,
    name: 'Gifts',
    tone: 'sky',
  },
];
