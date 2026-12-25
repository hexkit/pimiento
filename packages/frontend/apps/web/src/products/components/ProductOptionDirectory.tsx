import {
  type ProductOption,
  type ProductOptionPage,
  type ProductOptionValue,
} from '@pimiento/backend-http';
import { SlidersHorizontal } from 'lucide-react';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteProductOption } from '../actions/deleteProductOption.ts';
import { ProductBadge } from './ProductBadge.tsx';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductEditDisclosure } from './ProductEditDisclosure.tsx';
import { ProductOptionForm } from './ProductOptionForm.tsx';
import { ProductPanel } from './ProductPanel.tsx';

interface ProductOptionDirectoryProps {
  productOptionPage: ProductOptionPage;
  storeId: string;
}

const FIRST_PAGE: number = 1;

export function ProductOptionDirectory({
  productOptionPage,
  storeId,
}: ProductOptionDirectoryProps): React.JSX.Element {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <ProductPanel
        description="What shoppers choose, such as a color or a size. The products of this store share them, except the ones made for a single product."
        heading="Options"
        isWide
      >
        {productOptionPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {productOptionPage.page > FIRST_PAGE
              ? 'There are no more options.'
              : 'This store has no options yet. Create the first one.'}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {productOptionPage.items.map(
              (productOption: ProductOption): React.JSX.Element => (
                <li className="space-y-3 py-3" key={productOption.id}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <SlidersHorizontal
                        aria-hidden
                        className="size-5 shrink-0 text-pepper-600"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium break-all">
                            {productOption.title}
                          </p>
                          {productOption.isExclusive ? (
                            <ProductBadge tone="warning">
                              Only one product
                            </ProductBadge>
                          ) : null}
                        </div>
                        <ul
                          aria-label={`Values of ${productOption.title}`}
                          className="flex flex-wrap gap-1.5"
                        >
                          {productOption.values.map(
                            ({
                              id,
                              value,
                            }: ProductOptionValue): React.JSX.Element => (
                              <li key={id}>
                                <ProductBadge tone="neutral">
                                  {value}
                                </ProductBadge>
                              </li>
                            ),
                          )}
                        </ul>
                      </div>
                    </div>
                    <ProductDeletionButton
                      action={deleteProductOption}
                      fields={{ productOptionId: productOption.id, storeId }}
                      itemName={productOption.title}
                      prompt={`Delete “${productOption.title}” with its values?`}
                    />
                  </div>
                  <ProductEditDisclosure itemName={productOption.title}>
                    <ProductOptionForm
                      productOption={productOption}
                      storeId={storeId}
                    />
                  </ProductEditDisclosure>
                </li>
              ),
            )}
          </ul>
        )}
        <PageNavigation
          hasNextPage={
            productOptionPage.items.length === productOptionPage.pageSize
          }
          label="Option pages"
          page={productOptionPage.page}
          path={buildStoreSectionHref(storeId, 'products/options')}
        />
      </ProductPanel>
      <ProductPanel heading="New option">
        <ProductOptionForm storeId={storeId} />
      </ProductPanel>
    </div>
  );
}
