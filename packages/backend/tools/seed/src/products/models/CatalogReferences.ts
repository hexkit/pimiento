import { type ProductOption } from '@pimiento/backend-product-grpc';

export interface CatalogReferences {
  categoryIdByHandle: ReadonlyMap<string, string>;
  sharedOptionByTitle: ReadonlyMap<string, ProductOption>;
  shippingProfileIdByName: ReadonlyMap<string, string>;
  tagIdByValue: ReadonlyMap<string, string>;
  typeIdByValue: ReadonlyMap<string, string>;
}
