import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

export const storeIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The store identifier. One that is not a UUID answers 404 `store-not-found`.',
  in: 'path',
  name: 'storeId',
  required: true,
  schema: {
    type: 'string',
  },
};
