import {
  type Product,
  type ProductPage,
  type ProductStatus,
} from '@pimiento/backend-http';
import { ChevronRight, Shirt } from 'lucide-react';
import Link from 'next/link';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteProduct } from '../actions/deleteProduct.ts';
import { buildProductHref } from '../calculations/buildProductHref.ts';
import { describeProductStatus } from '../calculations/describeProductStatus.ts';
import { ProductBadge } from './ProductBadge.tsx';
import { ProductCreationForm } from './ProductCreationForm.tsx';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductPanel } from './ProductPanel.tsx';
import { ProductStatusFilter } from './ProductStatusFilter.tsx';
import { ProductTitleSearch } from './ProductTitleSearch.tsx';

interface ProductDirectoryProps {
  productPage: ProductPage;
  status: ProductStatus | undefined;
  storeId: string;
}

const FIRST_PAGE: number = 1;

function describeEmptyPage(
  page: number,
  status: ProductStatus | undefined,
): string {
  if (page > FIRST_PAGE) {
    return 'There are no more products.';
  }

  return status === undefined
    ? 'This store has no products yet. Create the first one.'
    : 'This store has no products with that status.';
}

export function ProductDirectory({
  productPage,
  status,
  storeId,
}: ProductDirectoryProps): React.JSX.Element {
  const productsPath: string = buildStoreSectionHref(storeId, 'products');

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <ProductPanel
        description="Everything this store sells, sorted by title."
        heading="Products"
        isWide
      >
        <ProductStatusFilter path={productsPath} status={status} />
        {productPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {describeEmptyPage(productPage.page, status)}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {productPage.items.map((product: Product): React.JSX.Element => (
              <li
                className="flex flex-wrap items-center justify-between gap-4 py-3"
                key={product.id}
              >
                <Link
                  className="group flex min-w-0 flex-1 items-center gap-3"
                  href={buildProductHref(storeId, product.id)}
                >
                  <Shirt
                    aria-hidden
                    className="size-5 shrink-0 text-pepper-600"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium break-all group-hover:text-purple-700">
                      {product.title}
                    </span>
                    <span className="block text-xs break-all text-stone-500">
                      {product.handle}
                    </span>
                  </span>
                  <ProductBadge
                    tone={
                      product.status === 'published' ? 'positive' : 'neutral'
                    }
                  >
                    {describeProductStatus(product.status)}
                  </ProductBadge>
                  <ChevronRight
                    aria-hidden
                    className="size-4 shrink-0 text-stone-400 group-hover:text-purple-700"
                  />
                </Link>
                <ProductDeletionButton
                  action={deleteProduct}
                  fields={{ productId: product.id, storeId }}
                  itemName={product.title}
                  prompt={`Delete “${product.title}” with its variants and their prices?`}
                />
              </li>
            ))}
          </ul>
        )}
        <PageNavigation
          hasNextPage={productPage.items.length === productPage.pageSize}
          label="Product pages"
          page={productPage.page}
          path={productsPath}
          {...(status === undefined ? {} : { query: { status } })}
        />
      </ProductPanel>
      <div className="space-y-6 self-start">
        <ProductPanel heading="Find a product">
          <ProductTitleSearch storeId={storeId} />
        </ProductPanel>
        <ProductPanel heading="New product">
          <ProductCreationForm storeId={storeId} />
        </ProductPanel>
      </div>
    </div>
  );
}
