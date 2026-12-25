import {
  type ProductTag,
  type ProductTagPage,
  type ProductType,
  type ProductTypePage,
} from '@pimiento/backend-http';

export type ProductTerm = ProductTag | ProductType;

export type ProductTermKind = 'tag' | 'type';

export type ProductTermPage = ProductTagPage | ProductTypePage;
