import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

export const publishedProductPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/PublishedProductPage',
      },
    },
  },
  description:
    'One page of the published products of the store, ordered by title, then by identifier, with the page and the page size it was read with. A page past the last product has no items.',
};

export const publishedProductVariantPageResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/PublishedProductVariantPage',
        },
      },
    },
    description:
      'One page of the variants of the published product, with their current prices, ordered by rank, then by title, then by identifier, with the page and the page size it was read with. A page past the last variant has no items.',
  };
