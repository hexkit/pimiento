import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

export const createdPriceRegionResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/PriceRegion',
      },
    },
  },
  description: 'The created price region, with its countries.',
};

export const updatedPriceRegionResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/PriceRegion',
      },
    },
  },
  description: 'The price region, as stored now, with its countries.',
};

export const priceRegionPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/PriceRegionPage',
      },
    },
  },
  description:
    'A page of the price regions of the store, with their countries, ordered by name, then by identifier.',
};

export const deletedPriceRegionResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The price region and its countries are deleted. No body is returned.',
};
