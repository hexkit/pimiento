import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

const STORE_CONTENT: OpenApi3Dot1ResponseObject['content'] = {
  'application/json': {
    schema: {
      $ref: '#/components/schemas/Store',
    },
  },
};

export const createdStoreResponseObject: OpenApi3Dot1ResponseObject = {
  content: STORE_CONTENT,
  description: 'The created store.',
};

export const renamedStoreResponseObject: OpenApi3Dot1ResponseObject = {
  content: STORE_CONTENT,
  description: 'The store with its new name.',
};

export const storeResponseObject: OpenApi3Dot1ResponseObject = {
  content: STORE_CONTENT,
  description: 'The store, as stored now.',
};
