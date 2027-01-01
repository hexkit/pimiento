import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

const MINIMUM_PUBLISHED_PRODUCT_PAGE_SIZE: number = 1;

export const MAXIMUM_PUBLISHED_PRODUCT_PAGE_SIZE: number = 5;

export const publishedProductIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The product identifier. One that the store has no published product with, or that is not a UUID, answers 404 `product-not-found`.',
  in: 'path',
  name: 'productId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const publishedProductPageSizeParameterObject: OpenApi3Dot1ParameterObject =
  {
    description: `The most products a page holds, from 1 through ${String(MAXIMUM_PUBLISHED_PRODUCT_PAGE_SIZE)}. It is lower than in other lists because each product carries its images and the titles of its options.`,
    in: 'query',
    name: 'pageSize',
    required: false,
    schema: {
      default: MAXIMUM_PUBLISHED_PRODUCT_PAGE_SIZE,
      maximum: MAXIMUM_PUBLISHED_PRODUCT_PAGE_SIZE,
      minimum: MINIMUM_PUBLISHED_PRODUCT_PAGE_SIZE,
      type: 'integer',
    },
  };
