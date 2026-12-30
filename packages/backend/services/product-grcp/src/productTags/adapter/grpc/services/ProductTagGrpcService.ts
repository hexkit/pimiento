import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type ProductTag,
  type ProductTagFindQuery,
  ProductTagManagementInputPort,
  type ProductTagToCreate,
} from '@pimiento/backend-product-application';
import {
  type CreateProductTag,
  type CreateManyProductTagRequest,
  type CreateManyProductTagResponse,
  type DeleteManyProductTagRequest,
  type DeleteManyProductTagResponse,
  type FindManyProductTagResponse,
  type FindOneProductTagResponse,
  type ProductTag as ProductTagMessage,
  type ProductTagFindQuery as ProductTagFindQueryMessage,
  ProductTagServiceService,
  type UpdateProductTagRequest,
  type UpdateProductTagResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';

@Service(ProductTagServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class ProductTagGrpcService {
  readonly #productTagManagementInputPort: ProductTagManagementInputPort;

  constructor(
    @inject(ProductTagManagementInputPort)
    productTagManagementInputPort: ProductTagManagementInputPort,
  ) {
    this.#productTagManagementInputPort = productTagManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyProductTagRequest;
  }): Promise<CreateManyProductTagResponse> {
    const productTags: ProductTag[] =
      await this.#productTagManagementInputPort.createMany(
        call.request.productTags.map(
          (productTag: CreateProductTag): ProductTagToCreate => ({
            storeId: call.request.storeId,
            value: productTag.value,
          }),
        ),
      );

    return {
      productTags: productTags.map(
        (productTag: ProductTag): ProductTagMessage =>
          this.#toProductTagMessage(productTag),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyProductTagRequest;
  }): Promise<DeleteManyProductTagResponse> {
    await this.#productTagManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ProductTagFindQueryMessage;
  }): Promise<FindManyProductTagResponse> {
    const productTags: ProductTag[] =
      await this.#productTagManagementInputPort.findMany(
        this.#toProductTagFindQuery(call.request),
      );

    return {
      productTags: productTags.map(
        (productTag: ProductTag): ProductTagMessage =>
          this.#toProductTagMessage(productTag),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ProductTagFindQueryMessage;
  }): Promise<FindOneProductTagResponse> {
    const productTag: ProductTag | null =
      await this.#productTagManagementInputPort.findOne(
        this.#toProductTagFindQuery(call.request),
      );

    if (productTag === null) {
      return {};
    }

    return { productTag: this.#toProductTagMessage(productTag) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateProductTagRequest;
  }): Promise<UpdateProductTagResponse> {
    const productTag: ProductTag =
      await this.#productTagManagementInputPort.update({
        id: call.request.id,
        storeId: call.request.storeId,
        value: call.request.value,
      });

    return { productTag: this.#toProductTagMessage(productTag) };
  }

  #toProductTagFindQuery(
    query: ProductTagFindQueryMessage,
  ): ProductTagFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        productIds: readRepeatedFilter(query.filters?.productIds),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        value: query.filters?.value,
        valueLike: query.filters?.valueLike,
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toProductTagMessage(productTag: ProductTag): ProductTagMessage {
    return {
      createdAt: productTag.createdAt,
      id: productTag.id,
      storeId: productTag.storeId,
      updatedAt: productTag.updatedAt,
      value: productTag.value,
    };
  }
}
