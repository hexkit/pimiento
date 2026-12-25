import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type ProductType,
  type ProductTypeFindQuery,
  ProductTypeManagementInputPort,
  type ProductTypeToCreate,
} from '@pimiento/backend-product-application';
import {
  type CreateProductType,
  type CreateManyProductTypeRequest,
  type CreateManyProductTypeResponse,
  type DeleteManyProductTypeRequest,
  type DeleteManyProductTypeResponse,
  type FindManyProductTypeResponse,
  type FindOneProductTypeResponse,
  type ProductType as ProductTypeMessage,
  type ProductTypeFindQuery as ProductTypeFindQueryMessage,
  ProductTypeServiceService,
  type UpdateProductTypeRequest,
  type UpdateProductTypeResponse,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';

@Service(ProductTypeServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class ProductTypeGrpcService {
  readonly #productTypeManagementInputPort: ProductTypeManagementInputPort;

  constructor(
    @inject(ProductTypeManagementInputPort)
    productTypeManagementInputPort: ProductTypeManagementInputPort,
  ) {
    this.#productTypeManagementInputPort = productTypeManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyProductTypeRequest;
  }): Promise<CreateManyProductTypeResponse> {
    const productTypes: ProductType[] =
      await this.#productTypeManagementInputPort.createMany(
        call.request.productTypes.map(
          (productType: CreateProductType): ProductTypeToCreate => ({
            storeId: call.request.storeId,
            value: productType.value,
          }),
        ),
      );

    return {
      productTypes: productTypes.map(
        (productType: ProductType): ProductTypeMessage =>
          this.#toProductTypeMessage(productType),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyProductTypeRequest;
  }): Promise<DeleteManyProductTypeResponse> {
    await this.#productTypeManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ProductTypeFindQueryMessage;
  }): Promise<FindManyProductTypeResponse> {
    const productTypes: ProductType[] =
      await this.#productTypeManagementInputPort.findMany(
        this.#toProductTypeFindQuery(call.request),
      );

    return {
      productTypes: productTypes.map(
        (productType: ProductType): ProductTypeMessage =>
          this.#toProductTypeMessage(productType),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ProductTypeFindQueryMessage;
  }): Promise<FindOneProductTypeResponse> {
    const productType: ProductType | null =
      await this.#productTypeManagementInputPort.findOne(
        this.#toProductTypeFindQuery(call.request),
      );

    if (productType === null) {
      return {};
    }

    return { productType: this.#toProductTypeMessage(productType) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateProductTypeRequest;
  }): Promise<UpdateProductTypeResponse> {
    const productType: ProductType =
      await this.#productTypeManagementInputPort.update({
        id: call.request.id,
        storeId: call.request.storeId,
        value: call.request.value,
      });

    return { productType: this.#toProductTypeMessage(productType) };
  }

  #toProductTypeFindQuery(
    query: ProductTypeFindQueryMessage,
  ): ProductTypeFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        valueLike: query.filters?.valueLike,
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toProductTypeMessage(productType: ProductType): ProductTypeMessage {
    return {
      createdAt: productType.createdAt,
      id: productType.id,
      storeId: productType.storeId,
      updatedAt: productType.updatedAt,
      value: productType.value,
    };
  }
}
