import { Apple, Cherry, Citrus, Egg, Milk, Salad } from 'lucide-react';

import { type Product } from '../models/Product.ts';

export const featuredProducts: readonly Product[] = [
  {
    detail: '500 g · Murcia',
    icon: Salad,
    id: 'sweet-red-peppers',
    label: 'Bestseller',
    name: 'Sweet red peppers',
    priceInCents: 349,
    tone: 'pepper',
  },
  {
    detail: '1 kg · Valencia',
    icon: Citrus,
    id: 'navel-oranges',
    name: 'Navel oranges',
    priceInCents: 279,
    tone: 'amber',
  },
  {
    detail: '6 apples · Asturias',
    icon: Apple,
    id: 'reineta-apples',
    label: 'New',
    name: 'Reineta apples',
    priceInCents: 399,
    tone: 'lime',
  },
  {
    detail: '250 g · Jerte valley',
    icon: Cherry,
    id: 'picota-cherries',
    name: 'Picota cherries',
    priceInCents: 599,
    tone: 'purple',
  },
  {
    detail: '12 eggs · free range',
    icon: Egg,
    id: 'free-range-eggs',
    name: 'Free-range eggs',
    priceInCents: 429,
    tone: 'stone',
  },
  {
    detail: '1 l · whole milk',
    icon: Milk,
    id: 'organic-milk',
    name: 'Organic milk',
    priceInCents: 159,
    tone: 'sky',
  },
];
