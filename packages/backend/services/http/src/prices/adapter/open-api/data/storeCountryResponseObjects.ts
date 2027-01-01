import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

export const storeCountryPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StoreCountryPage',
      },
    },
  },
  description:
    'One page of the countries that the store serves, each with the currency of its prices there, ordered by country code, with the page and the page size it was read with, and whether there is a next page. A page past the last country has no items.',
};
