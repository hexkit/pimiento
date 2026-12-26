import {
  type CreateProduct,
  type ProductOption,
  type ProductOptionValue,
  type SetProductOptionSelection,
} from '@pimiento/backend-product-grpc';

import { requireReference } from '../../references/calculations/requireReference.js';
import { type CatalogReferences } from '../models/CatalogReferences.js';
import { type SeedProduct } from '../models/SeedProduct.js';
import { type SeedProductOption } from '../models/SeedProductOption.js';
import { findOptionValues } from './findOptionValues.js';

function buildImageUrl(imageName: string): string {
  return `https://picsum.photos/seed/${imageName}/800/800`;
}

function buildSharedOptionSelection(
  { title, values }: SeedProductOption,
  sharedOptionByTitle: ReadonlyMap<string, ProductOption>,
): SetProductOptionSelection {
  const option: ProductOption = requireReference(sharedOptionByTitle, title);

  return {
    selection: {
      $case: 'existing',
      existing: {
        optionId: option.id,
        valueIds: findOptionValues(option, values).map(
          ({ id }: ProductOptionValue): string => id,
        ),
      },
    },
  };
}

function buildExclusiveOptionSelection({
  title,
  values,
}: SeedProductOption): SetProductOptionSelection {
  return {
    selection: {
      $case: 'exclusive',
      exclusive: { title, values: [...values] },
    },
  };
}

export function buildProduct(
  seedProduct: SeedProduct,
  references: CatalogReferences,
): CreateProduct {
  return {
    categoryIds: seedProduct.categoryHandles.map((handle: string): string =>
      requireReference(references.categoryIdByHandle, handle),
    ),
    description: seedProduct.description,
    handle: seedProduct.handle,
    imageUrls: [
      buildImageUrl(`${seedProduct.handle}-front`),
      buildImageUrl(`${seedProduct.handle}-back`),
    ],
    material: seedProduct.material,
    options: [
      ...seedProduct.sharedOptions.map(
        (option: SeedProductOption): SetProductOptionSelection =>
          buildSharedOptionSelection(option, references.sharedOptionByTitle),
      ),
      ...seedProduct.exclusiveOptions.map(buildExclusiveOptionSelection),
    ],
    originCountry: seedProduct.originCountry,
    shippingProfileId: requireReference(
      references.shippingProfileIdByName,
      seedProduct.shippingProfileName,
    ),
    status: seedProduct.status,
    subtitle: seedProduct.subtitle,
    tagIds: seedProduct.tags.map((tag: string): string =>
      requireReference(references.tagIdByValue, tag),
    ),
    thumbnail: buildImageUrl(`${seedProduct.handle}-front`),
    title: seedProduct.title,
    typeId: requireReference(references.typeIdByValue, seedProduct.type),
    weight: seedProduct.weight,
  };
}
