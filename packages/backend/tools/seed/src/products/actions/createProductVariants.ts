import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyProductOptionResponse,
  type Product,
  type ProductOption,
  type ProductOptionSelection,
} from '@pimiento/backend-product-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { requireReference } from '../../references/calculations/requireReference.js';
import { buildProductVariants } from '../calculations/buildProductVariants.js';
import { type SeedProduct } from '../models/SeedProduct.js';

export async function createProductVariants(
  {
    productOption: productOptionClient,
    productVariant: productVariantClient,
  }: GrpcClients,
  storeId: string,
  seedProducts: readonly SeedProduct[],
  products: readonly Product[],
): Promise<void> {
  const { productOptions }: FindManyProductOptionResponse = await callGrpcUnary(
    productOptionClient.findMany.bind(productOptionClient),
    { filters: { ids: [], storeIds: [storeId] } },
    GRPC_TIMEOUT_MILLISECONDS,
  );
  const optionById: ReadonlyMap<string, ProductOption> = new Map(
    productOptions.map((option: ProductOption): [string, ProductOption] => [
      option.id,
      option,
    ]),
  );
  const productByHandle: ReadonlyMap<string, Product> = new Map(
    products.map((product: Product): [string, Product] => [
      product.handle,
      product,
    ]),
  );

  for (const seedProduct of seedProducts) {
    const product: Product = requireReference(
      productByHandle,
      seedProduct.handle,
    );

    await callGrpcUnary(
      productVariantClient.createMany.bind(productVariantClient),
      {
        productId: product.id,
        productVariants: buildProductVariants(
          seedProduct,
          product.options.map(
            ({ optionId }: ProductOptionSelection): ProductOption =>
              requireReference(optionById, optionId),
          ),
        ),
        storeId,
      },
      GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}
