import {
  type ProductImage as HttpProductImage,
  type ProductOptionValue as HttpProductOptionValue,
  type PublishedProduct as HttpPublishedProduct,
  type PublishedProductOption as HttpPublishedProductOption,
} from '@pimiento/backend-http';
import {
  type ProductImage,
  type ProductOptionValue,
  type PublishedProduct,
  type PublishedProductOption,
} from '@pimiento/backend-product-grpc';
import { type Store } from '@pimiento/backend-store-store-grpc';

import { buildHttpStore } from '../../../../stores/adapter/http/calculations/buildHttpStore.js';

export function buildHttpPublishedProduct(
  publishedProduct: PublishedProduct,
  store: Store,
): HttpPublishedProduct {
  return {
    description: publishedProduct.description ?? null,
    handle: publishedProduct.handle,
    id: publishedProduct.id,
    images: publishedProduct.images.map(
      ({ id, url }: ProductImage): HttpProductImage => ({ id, url }),
    ),
    isShippable: publishedProduct.isShippable,
    options: publishedProduct.options.map(buildHttpPublishedProductOption),
    store: buildHttpStore({ store }),
    subtitle: publishedProduct.subtitle ?? null,
    thumbnail: publishedProduct.thumbnail ?? null,
    title: publishedProduct.title,
  };
}

function buildHttpPublishedProductOption({
  id,
  title,
  values,
}: PublishedProductOption): HttpPublishedProductOption {
  return {
    id,
    title,
    values: values.map((value: ProductOptionValue): HttpProductOptionValue => ({
      id: value.id,
      value: value.value,
    })),
  };
}
