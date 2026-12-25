import { type ProductValueKind } from '../models/ProductValueKind.js';
import {
  createProductTagOperation,
  createProductTypeOperation,
  deleteProductTagOperation,
  deleteProductTypeOperation,
  searchProductTagsOperation,
  searchProductTypesOperation,
  updateProductTagOperation,
  updateProductTypeOperation,
} from './productHttpOperations.js';

export const productValueKindByName: Readonly<
  Record<string, ProductValueKind>
> = {
  'product tag': {
    createOperation: createProductTagOperation,
    deleteOperation: deleteProductTagOperation,
    idParameter: 'productTagId',
    pageSchemaName: 'ProductTagPage',
    resourceKind: 'productTag',
    schemaName: 'ProductTag',
    searchOperation: searchProductTagsOperation,
    updateOperation: updateProductTagOperation,
  },
  'product type': {
    createOperation: createProductTypeOperation,
    deleteOperation: deleteProductTypeOperation,
    idParameter: 'productTypeId',
    pageSchemaName: 'ProductTypePage',
    resourceKind: 'productType',
    schemaName: 'ProductType',
    searchOperation: searchProductTypesOperation,
    updateOperation: updateProductTypeOperation,
  },
};
