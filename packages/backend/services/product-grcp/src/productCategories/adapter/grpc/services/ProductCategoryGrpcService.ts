import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type ProductCategory,
  type ProductCategoryFindQuery,
  ProductCategoryManagementInputPort,
  type ProductCategoryToCreate,
} from '@pimiento/backend-product-application';
import {
  type CreateProductCategory,
  type CreateManyProductCategoryRequest,
  type CreateManyProductCategoryResponse,
  type DeleteManyProductCategoryRequest,
  type DeleteManyProductCategoryResponse,
  type FindManyProductCategoryResponse,
  type FindOneProductCategoryResponse,
  type ProductCategory as ProductCategoryMessage,
  type ProductCategoryFindQuery as ProductCategoryFindQueryMessage,
  ProductCategoryServiceService,
  type UpdateProductCategoryRequest,
  type UpdateProductCategoryResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';
import { readNullable } from '../../../../products/adapter/grpc/calculations/readNullable.js';

@Service(ProductCategoryServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class ProductCategoryGrpcService {
  readonly #productCategoryManagementInputPort: ProductCategoryManagementInputPort;

  constructor(
    @inject(ProductCategoryManagementInputPort)
    productCategoryManagementInputPort: ProductCategoryManagementInputPort,
  ) {
    this.#productCategoryManagementInputPort =
      productCategoryManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyProductCategoryRequest;
  }): Promise<CreateManyProductCategoryResponse> {
    const productCategories: ProductCategory[] =
      await this.#productCategoryManagementInputPort.createMany(
        call.request.productCategories.map(
          (
            productCategory: CreateProductCategory,
          ): ProductCategoryToCreate => ({
            description: productCategory.description,
            handle: productCategory.handle,
            isActive: productCategory.isActive,
            isInternal: productCategory.isInternal,
            name: productCategory.name,
            parentCategoryId: productCategory.parentCategoryId,
            rank: productCategory.rank,
            storeId: call.request.storeId,
          }),
        ),
      );

    return {
      productCategories: productCategories.map(
        (productCategory: ProductCategory): ProductCategoryMessage =>
          this.#toProductCategoryMessage(productCategory),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyProductCategoryRequest;
  }): Promise<DeleteManyProductCategoryResponse> {
    await this.#productCategoryManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ProductCategoryFindQueryMessage;
  }): Promise<FindManyProductCategoryResponse> {
    const productCategories: ProductCategory[] =
      await this.#productCategoryManagementInputPort.findMany(
        this.#toProductCategoryFindQuery(call.request),
      );

    return {
      productCategories: productCategories.map(
        (productCategory: ProductCategory): ProductCategoryMessage =>
          this.#toProductCategoryMessage(productCategory),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ProductCategoryFindQueryMessage;
  }): Promise<FindOneProductCategoryResponse> {
    const productCategory: ProductCategory | null =
      await this.#productCategoryManagementInputPort.findOne(
        this.#toProductCategoryFindQuery(call.request),
      );

    if (productCategory === null) {
      return {};
    }

    return { productCategory: this.#toProductCategoryMessage(productCategory) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateProductCategoryRequest;
  }): Promise<UpdateProductCategoryResponse> {
    const productCategory: ProductCategory =
      await this.#productCategoryManagementInputPort.update({
        description: call.request.description,
        handle: call.request.handle,
        id: call.request.id,
        isActive: call.request.isActive,
        isInternal: call.request.isInternal,
        name: call.request.name,
        parentCategoryId: readNullable(call.request.parentCategoryId),
        rank: call.request.rank,
        storeId: call.request.storeId,
      });

    return { productCategory: this.#toProductCategoryMessage(productCategory) };
  }

  #toProductCategoryFindQuery(
    query: ProductCategoryFindQueryMessage,
  ): ProductCategoryFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        nameLike: query.filters?.nameLike,
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toProductCategoryMessage(
    productCategory: ProductCategory,
  ): ProductCategoryMessage {
    return {
      createdAt: productCategory.createdAt,
      description: productCategory.description,
      handle: productCategory.handle,
      id: productCategory.id,
      isActive: productCategory.isActive,
      isInternal: productCategory.isInternal,
      mpath: productCategory.mpath,
      name: productCategory.name,
      parentCategoryId: productCategory.parentCategoryId ?? undefined,
      rank: productCategory.rank,
      storeId: productCategory.storeId,
      updatedAt: productCategory.updatedAt,
    };
  }
}
