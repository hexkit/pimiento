import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
} from '@pimiento/backend-common';

const MINIMUM_NATURAL_NUMBER: number = 1;

export const pageParameterObject: OpenApi3Dot1ParameterObject = {
  description: 'The page to read, from 1.',
  in: 'query',
  name: 'page',
  required: false,
  schema: {
    default: DEFAULT_PAGE,
    minimum: MINIMUM_NATURAL_NUMBER,
    type: 'integer',
  },
};

export const pageSizeParameterObject: OpenApi3Dot1ParameterObject = {
  description: `The most items a page holds, from 1 through ${String(MAX_PAGE_SIZE)}.`,
  in: 'query',
  name: 'pageSize',
  required: false,
  schema: {
    default: DEFAULT_PAGE_SIZE,
    maximum: MAX_PAGE_SIZE,
    minimum: MINIMUM_NATURAL_NUMBER,
    type: 'integer',
  },
};
