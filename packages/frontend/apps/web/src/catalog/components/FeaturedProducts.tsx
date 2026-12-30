import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { SEARCH_PATH } from '../../productSearch/data/searchPath.ts';
import { featuredProducts } from '../data/featuredProducts.ts';
import { type Product } from '../models/Product.ts';
import { ProductCard } from './ProductCard.tsx';

export function FeaturedProducts(): React.JSX.Element {
  return (
    <section
      aria-labelledby="featured-heading"
      className="bg-white py-16"
      id="featured"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h2
              className="font-display text-3xl font-extrabold tracking-tight"
              id="featured-heading"
            >
              Fresh this week
            </h2>
            <p className="text-stone-600">
              A taste of what is coming. Online ordering opens soon.
            </p>
          </div>
          <Link
            className={buildButtonClassName('secondary')}
            href={SEARCH_PATH}
          >
            Browse all products
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product: Product): React.JSX.Element => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
