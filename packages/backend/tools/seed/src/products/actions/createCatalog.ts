import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type CreateManyProductOptionResponse,
  type CreateManyProductResponse,
  type CreateManyProductTagResponse,
  type CreateManyProductTypeResponse,
  type CreateProduct,
  type CreateProductOption,
  type CreateProductTag,
  type CreateProductType,
  type ProductOption,
  type ProductTag,
  type ProductType,
} from '@pimiento/backend-product-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { indexIds } from '../../references/calculations/indexIds.js';
import { buildProduct } from '../calculations/buildProduct.js';
import { type CatalogReferences } from '../models/CatalogReferences.js';
import { type SeedCatalog } from '../models/SeedCatalog.js';
import { type SeedProduct } from '../models/SeedProduct.js';
import { type SeedProductOption } from '../models/SeedProductOption.js';
import { createProductCategories } from './createProductCategories.js';
import { createProductVariants } from './createProductVariants.js';

export async function createCatalog(
  grpcClients: GrpcClients,
  storeId: string,
  catalog: SeedCatalog,
  shippingProfileIdByName: ReadonlyMap<string, string>,
  taxClassIdByName: ReadonlyMap<string, string>,
): Promise<void> {
  const { productOptions }: CreateManyProductOptionResponse =
    await callGrpcUnary(
      grpcClients.productOption.createMany.bind(grpcClients.productOption),
      {
        productOptions: catalog.sharedOptions.map(
          ({ title, values }: SeedProductOption): CreateProductOption => ({
            title,
            values: [...values],
          }),
        ),
        storeId,
      },
      GRPC_TIMEOUT_MILLISECONDS,
    );

  const { productTags }: CreateManyProductTagResponse = await callGrpcUnary(
    grpcClients.productTag.createMany.bind(grpcClients.productTag),
    {
      productTags: catalog.tags.map((value: string): CreateProductTag => ({
        value,
      })),
      storeId,
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  const { productTypes }: CreateManyProductTypeResponse = await callGrpcUnary(
    grpcClients.productType.createMany.bind(grpcClients.productType),
    {
      productTypes: catalog.types.map((value: string): CreateProductType => ({
        value,
      })),
      storeId,
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  const references: CatalogReferences = {
    categoryIdByHandle: await createProductCategories(
      grpcClients,
      storeId,
      catalog.categories,
      taxClassIdByName,
    ),
    sharedOptionByTitle: new Map(
      productOptions.map((option: ProductOption): [string, ProductOption] => [
        option.title,
        option,
      ]),
    ),
    shippingProfileIdByName,
    tagIdByValue: indexIds(productTags, (tag: ProductTag): string => tag.value),
    typeIdByValue: indexIds(
      productTypes,
      (type: ProductType): string => type.value,
    ),
  };

  const { products }: CreateManyProductResponse = await callGrpcUnary(
    grpcClients.product.createMany.bind(grpcClients.product),
    {
      products: catalog.products.map((product: SeedProduct): CreateProduct =>
        buildProduct(product, references),
      ),
      storeId,
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  await createProductVariants(grpcClients, storeId, catalog.products, products);
}
