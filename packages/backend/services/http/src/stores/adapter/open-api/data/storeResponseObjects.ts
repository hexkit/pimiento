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

export const storeManagerAddedResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The user manages the store. Adding a manager again changes nothing. No body is returned.',
};

export const storeManagerListResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StoreManagerList',
      },
    },
  },
  description:
    'The managers of the store, ordered by the time each was added, then by user identifier.',
};

export const storeManagerRemovedResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The user no longer manages the store. Removing a user who does not manage it changes nothing. No body is returned.',
};

export const deletedStoreResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The store and every manager of it are deleted. No body is returned.',
};

export const storePageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/StorePage',
      },
    },
  },
  description:
    'One page of stores ordered by name, then by identifier, with the page and the page size it was read with. An admin gets every store, and a store manager only the stores they manage. A page past the last store has no items.',
};
