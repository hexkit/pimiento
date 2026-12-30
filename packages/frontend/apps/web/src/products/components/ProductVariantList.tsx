import {
  type Currency,
  type Product,
  type ProductOption,
  type ProductVariant,
  type ProductVariantPage,
} from '@pimiento/backend-http';
import { Barcode } from 'lucide-react';

import { EditDisclosure } from '../../common/components/EditDisclosure.tsx';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { PriceList } from '../../prices/components/PriceList.tsx';
import { deleteProductVariant } from '../actions/deleteProductVariant.ts';
import { buildProductHref } from '../calculations/buildProductHref.ts';
import { buildVariantOptionValues } from '../calculations/buildVariantOptionValues.ts';
import { type VariantOptionValue } from '../models/VariantOptionValue.ts';
import { ProductBadge } from './ProductBadge.tsx';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductVariantForm } from './ProductVariantForm.tsx';

interface ProductVariantListProps {
  currencies: readonly Currency[];
  pageQuery: Readonly<Record<string, string>>;
  product: Product;
  productOptions: readonly ProductOption[];
  variantPage: ProductVariantPage;
}

const FIRST_PAGE: number = 1;

function describeSku(variant: ProductVariant): string {
  return variant.sku === null ? 'No SKU' : `SKU ${variant.sku}`;
}

export function ProductVariantList({
  currencies,
  pageQuery,
  product,
  productOptions,
  variantPage,
}: ProductVariantListProps): React.JSX.Element {
  return (
    <>
      {variantPage.items.length === 0 ? (
        <p className="text-sm text-stone-600">
          {variantPage.page > FIRST_PAGE
            ? 'There are no more variants.'
            : 'This product has no variants yet. Create the first one.'}
        </p>
      ) : (
        <ul className="divide-y divide-stone-200">
          {variantPage.items.map(
            (variant: ProductVariant): React.JSX.Element => (
              <li className="space-y-3 py-3" key={variant.id}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Barcode
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium break-all">{variant.title}</p>
                      <p className="text-xs break-all text-stone-500">
                        {describeSku(variant)}
                      </p>
                      {productOptions.length === 0 ? null : (
                        <ul
                          aria-label={`Options of ${variant.title}`}
                          className="flex flex-wrap gap-1.5"
                        >
                          {buildVariantOptionValues(
                            variant,
                            productOptions,
                          ).map(
                            ({
                              optionId,
                              optionTitle,
                              value,
                            }: VariantOptionValue): React.JSX.Element => (
                              <li key={optionId}>
                                <ProductBadge
                                  tone={
                                    value === undefined ? 'warning' : 'neutral'
                                  }
                                >
                                  {value === undefined
                                    ? `${optionTitle}: no value yet, edit to choose one`
                                    : `${optionTitle}: ${value}`}
                                </ProductBadge>
                              </li>
                            ),
                          )}
                        </ul>
                      )}
                      {variant.priceSet.prices.length === 0 ? (
                        <p className="text-xs text-stone-500">No prices</p>
                      ) : (
                        <PriceList
                          label={`Prices of ${variant.title}`}
                          prices={variant.priceSet.prices}
                        />
                      )}
                    </div>
                  </div>
                  <ProductDeletionButton
                    action={deleteProductVariant}
                    fields={{
                      productId: variant.productId,
                      productVariantId: variant.id,
                      storeId: variant.storeId,
                    }}
                    itemName={variant.title}
                    prompt={`Delete “${variant.title}” with its prices?`}
                  />
                </div>
                <EditDisclosure itemName={variant.title}>
                  <ProductVariantForm
                    currencies={currencies}
                    product={product}
                    productOptions={productOptions}
                    variant={variant}
                  />
                </EditDisclosure>
              </li>
            ),
          )}
        </ul>
      )}
      <PageNavigation
        hasNextPage={variantPage.items.length === variantPage.pageSize}
        label="Variant pages"
        page={variantPage.page}
        path={buildProductHref(product.storeId, product.id)}
        query={pageQuery}
      />
    </>
  );
}
