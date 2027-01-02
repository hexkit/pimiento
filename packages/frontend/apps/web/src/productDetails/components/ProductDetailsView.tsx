'use client';

import {
  type PublishedProduct,
  type PublishedProductVariant,
} from '@pimiento/backend-http';
import { Store as StoreIcon } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { AddToCartForm } from '../../carts/components/AddToCartForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { buildSearchHref } from '../../productSearch/calculations/buildSearchHref.ts';
import { buildProductDetailsHref } from '../calculations/buildProductDetailsHref.ts';
import { canOptionsTellVariantsApart } from '../calculations/canOptionsTellVariantsApart.ts';
import { findLowestPrice } from '../calculations/findLowestPrice.ts';
import { findVariantByValues } from '../calculations/findVariantByValues.ts';
import { listShownImageUrls } from '../calculations/listShownImageUrls.ts';
import { readChosenValueIds } from '../calculations/readChosenValueIds.ts';
import { type ChosenValueIds } from '../models/ChosenValueIds.ts';
import { type DeliveryCountry } from '../models/DeliveryCountry.ts';
import { ProductGallery } from './ProductGallery.tsx';
import { ProductPrice } from './ProductPrice.tsx';
import { ProductVariantChoice } from './ProductVariantChoice.tsx';

interface ProductDetailsViewProps {
  children: React.ReactNode;
  deliveryCountry: DeliveryCountry | undefined;
  product: PublishedProduct;
  variants: readonly PublishedProductVariant[];
}

const VARIANT_PARAMETER: string = 'variant';

export function ProductDetailsView({
  children,
  deliveryCountry,
  product,
  variants,
}: ProductDetailsViewProps): React.JSX.Element {
  const variantIdOfAddress: string | null =
    useSearchParams().get(VARIANT_PARAMETER);
  const [lastVariantIdOfAddress, setLastVariantIdOfAddress] = useState<
    string | null
  >(variantIdOfAddress);
  const [chosenVariantId, setChosenVariantId] = useState<string | null>(
    () => findShownVariant(variants, variantIdOfAddress)?.id ?? null,
  );
  const chosenVariant: PublishedProductVariant | undefined = findShownVariant(
    variants,
    chosenVariantId,
  );
  const [chosenValueIds, setChosenValueIds] = useState<ChosenValueIds>(() =>
    readChosenValueIds(product.options, chosenVariant),
  );

  if (variantIdOfAddress !== lastVariantIdOfAddress) {
    setLastVariantIdOfAddress(variantIdOfAddress);
    followAddress(findShownVariant(variants, variantIdOfAddress));
  }

  /** A choice on this page changes the address too, and then there is nothing to follow. */
  function followAddress(
    variantOfAddress: PublishedProductVariant | undefined,
  ): void {
    if (variantOfAddress?.id !== chosenVariant?.id) {
      setChosenVariantId(variantOfAddress?.id ?? null);
      setChosenValueIds(readChosenValueIds(product.options, variantOfAddress));
    }
  }

  function chooseVariant(variantId: string | null): void {
    const path: string = buildProductDetailsHref(product.store.id, product.id);

    setChosenVariantId(variantId);
    window.history.replaceState(
      null,
      '',
      variantId === null
        ? path
        : `${path}?${new URLSearchParams({ [VARIANT_PARAMETER]: variantId }).toString()}`,
    );
  }

  function chooseValue(optionId: string, valueId: string): void {
    const nextChosenValueIds: ChosenValueIds = {
      ...chosenValueIds,
      [optionId]: valueId,
    };

    setChosenValueIds(nextChosenValueIds);
    chooseVariant(
      findVariantByValues(product.options, variants, nextChosenValueIds)?.id ??
        null,
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <ProductGallery
        key={chosenVariant?.id ?? ''}
        productTitle={product.title}
        urls={listShownImageUrls(product, chosenVariant)}
      />
      <div className="min-w-0 space-y-6">
        <div className="space-y-2">
          <Link
            className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-purple-700 hover:text-purple-900"
            href={buildSearchHref({ storeId: product.store.id })}
          >
            <StoreIcon aria-hidden className="size-4 shrink-0" />
            <span className="truncate">{product.store.name}</span>
          </Link>
          <h1 className="font-display text-3xl font-extrabold tracking-tight wrap-anywhere">
            {product.title}
          </h1>
          {product.subtitle === null ? null : (
            <p className="text-lg wrap-anywhere text-stone-600">
              {product.subtitle}
            </p>
          )}
        </div>
        {variants.length === 0 ? (
          <Alert tone="info">
            <p>This product is not on sale yet.</p>
          </Alert>
        ) : (
          <>
            <div aria-live="polite" className="space-y-1">
              {chosenVariant === undefined ? null : (
                <p className="font-semibold wrap-anywhere">
                  {chosenVariant.title}
                </p>
              )}
              {deliveryCountry === undefined ? null : (
                <ProductPrice
                  chosenVariant={chosenVariant}
                  deliveryCountry={deliveryCountry}
                  variants={variants}
                />
              )}
            </div>
            {variants.length === 1 ? null : (
              <ProductVariantChoice
                areVariantsChosenByTitle={
                  !canOptionsTellVariantsApart(product.options, variants)
                }
                chosenValueIds={chosenValueIds}
                chosenVariant={chosenVariant}
                onChooseValue={chooseValue}
                onChooseVariant={chooseVariant}
                options={product.options}
                variants={variants}
              />
            )}
            {children}
            {deliveryCountry === undefined || !product.isShippable ? null : (
              <AddToCartForm
                countryCode={deliveryCountry.code}
                isOnSale={
                  findLowestPrice(
                    chosenVariant === undefined ? variants : [chosenVariant],
                    deliveryCountry.currencyCode,
                  ) !== undefined
                }
                productId={product.id}
                productVariant={chosenVariant}
                storeId={product.store.id}
              />
            )}
          </>
        )}
        {product.isShippable ? null : (
          <Alert tone="info">
            <p>
              This product cannot be ordered, because it cannot be sent yet.
            </p>
          </Alert>
        )}
        {product.description === null ? null : (
          <p className="wrap-anywhere whitespace-pre-line text-stone-700">
            {product.description}
          </p>
        )}
      </div>
    </div>
  );
}

function findShownVariant(
  variants: readonly PublishedProductVariant[],
  chosenVariantId: string | null,
): PublishedProductVariant | undefined {
  return variants.length === 1
    ? variants[0]
    : variants.find(
        ({ id }: PublishedProductVariant): boolean => id === chosenVariantId,
      );
}
