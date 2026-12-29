import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type CreateManyProductCategoryResponse,
  type CreateProductCategory,
  type ProductCategory,
} from '@pimiento/backend-product-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { indexIds } from '../../references/calculations/indexIds.js';
import { requireReference } from '../../references/calculations/requireReference.js';
import { type SeedProductCategory } from '../models/SeedProductCategory.js';

export async function createProductCategories(
  grpcClients: GrpcClients,
  storeId: string,
  categories: readonly SeedProductCategory[],
  taxClassIdByName: ReadonlyMap<string, string>,
  parentCategoryId?: string,
): Promise<Map<string, string>> {
  const { productCategories }: CreateManyProductCategoryResponse =
    await callGrpcUnary(
      grpcClients.productCategory.createMany.bind(grpcClients.productCategory),
      {
        productCategories: categories.map(
          (
            { handle, name, taxClassName }: SeedProductCategory,
            rank: number,
          ): CreateProductCategory => ({
            handle,
            isActive: true,
            isInternal: false,
            name,
            parentCategoryId,
            rank,
            taxClassId:
              taxClassName === undefined
                ? undefined
                : requireReference(taxClassIdByName, taxClassName),
          }),
        ),
        storeId,
      },
      GRPC_TIMEOUT_MILLISECONDS,
    );

  const categoryIdByHandle: Map<string, string> = indexIds(
    productCategories,
    (category: ProductCategory): string => category.handle,
  );

  for (const { children, handle } of categories) {
    if (children.length > 0) {
      const childIdByHandle: Map<string, string> =
        await createProductCategories(
          grpcClients,
          storeId,
          children,
          taxClassIdByName,
          requireReference(categoryIdByHandle, handle),
        );

      for (const [childHandle, childId] of childIdByHandle) {
        categoryIdByHandle.set(childHandle, childId);
      }
    }
  }

  return categoryIdByHandle;
}
