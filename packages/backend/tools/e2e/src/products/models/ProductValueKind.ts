import { type HttpOperation } from '../../http/models/HttpOperation.js';

export interface ProductValueKind {
  createOperation: HttpOperation;
  deleteOperation: HttpOperation;
  idParameter: string;
  pageSchemaName: 'ProductTagPage' | 'ProductTypePage';
  resourceKind: 'productTag' | 'productType';
  schemaName: 'ProductTag' | 'ProductType';
  searchOperation: HttpOperation;
  updateOperation: HttpOperation;
}
