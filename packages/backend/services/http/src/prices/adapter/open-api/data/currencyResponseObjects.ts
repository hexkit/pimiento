import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

export const createdCurrencyResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/Currency',
      },
    },
  },
  description: 'The created currency.',
};

export const updatedCurrencyResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/Currency',
      },
    },
  },
  description: 'The currency, as stored now.',
};

export const currencyListResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/CurrencyList',
      },
    },
  },
  description: 'The currencies, ordered by code.',
};

export const deletedCurrencyResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The currency is deleted. No body is returned.',
};
