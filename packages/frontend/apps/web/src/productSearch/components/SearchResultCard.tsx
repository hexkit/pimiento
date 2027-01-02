import {
  type ProductSearchResult,
  type ProductVariantPrice,
} from '@pimiento/backend-http';
import { Store as StoreIcon } from 'lucide-react';
import Link from 'next/link';

import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { buildProductDetailsHref } from '../../productDetails/calculations/buildProductDetailsHref.ts';
import { buildSearchHref } from '../calculations/buildSearchHref.ts';
import { findShownPrice } from '../calculations/findShownPrice.ts';
import { ProductThumbnail } from './ProductThumbnail.tsx';

interface SearchResultCardProps {
  currencyCode: string;
  product: ProductSearchResult;
}

export function SearchResultCard({
  currencyCode,
  product,
}: SearchResultCardProps): React.JSX.Element {
  const price: ProductVariantPrice | undefined = findShownPrice(
    product.prices,
    currencyCode,
  );
  const summary: string | null = product.subtitle ?? product.description;

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200 transition-shadow hover:shadow-lg hover:shadow-stone-900/5">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-purple-100">
        <ProductThumbnail
          iconClassName="size-16"
          sizes="(min-width: 1024px) 18rem, (min-width: 640px) 50vw, 100vw"
          url={product.thumbnail}
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1">
          <h3 className="line-clamp-2 font-semibold wrap-anywhere">
            <Link
              className="after:absolute after:inset-0"
              href={buildProductDetailsHref(product.store.id, product.id)}
            >
              {product.title}
            </Link>
          </h3>
          {summary === null ? null : (
            <p className="line-clamp-2 text-sm wrap-anywhere text-stone-500">
              {summary}
            </p>
          )}
        </div>
        <div className="mt-auto space-y-2">
          <p className="font-display text-lg font-bold text-pepper-700">
            {price === undefined ? (
              <span className="text-sm font-medium text-stone-500">
                Price not set yet
              </span>
            ) : (
              <>
                <span className="text-xs font-medium text-stone-500">
                  From{' '}
                </span>
                {formatMoney(price)}
              </>
            )}
          </p>
          <Link
            className="relative z-10 inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-purple-700 hover:text-purple-900"
            href={buildSearchHref({ currencyCode, storeId: product.store.id })}
          >
            <StoreIcon aria-hidden className="size-4 shrink-0" />
            <span className="truncate">{product.store.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
