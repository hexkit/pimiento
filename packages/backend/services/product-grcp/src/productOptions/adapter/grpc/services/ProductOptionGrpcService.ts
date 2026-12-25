import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type ProductOption,
  type ProductOptionFindQuery,
  ProductOptionManagementInputPort,
  type ProductOptionToCreate,
  type ProductOptionValueToSet,
} from '@pimiento/backend-product-application';
import {
  type CreateProductOption,
  type CreateManyProductOptionRequest,
  type CreateManyProductOptionResponse,
  type DeleteManyProductOptionRequest,
  type DeleteManyProductOptionResponse,
  type FindManyProductOptionResponse,
  type FindOneProductOptionResponse,
  type ProductOption as ProductOptionMessage,
  type ProductOptionFindQuery as ProductOptionFindQueryMessage,
  ProductOptionServiceService,
  type UpdateProductOptionRequest,
  type UpdateProductOptionResponse,
  type SetProductOptionValue,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';

@Service(ProductOptionServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class ProductOptionGrpcService {
  readonly #productOptionManagementInputPort: ProductOptionManagementInputPort;

  constructor(
    @inject(ProductOptionManagementInputPort)
    productOptionManagementInputPort: ProductOptionManagementInputPort,
  ) {
    this.#productOptionManagementInputPort = productOptionManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyProductOptionRequest;
  }): Promise<CreateManyProductOptionResponse> {
    const productOptions: ProductOption[] =
      await this.#productOptionManagementInputPort.createMany(
        call.request.productOptions.map(
          (productOption: CreateProductOption): ProductOptionToCreate => ({
            storeId: call.request.storeId,
            title: productOption.title,
            values: productOption.values,
          }),
        ),
      );

    return {
      productOptions: productOptions.map(
        (productOption: ProductOption): ProductOptionMessage =>
          this.#toProductOptionMessage(productOption),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyProductOptionRequest;
  }): Promise<DeleteManyProductOptionResponse> {
    await this.#productOptionManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ProductOptionFindQueryMessage;
  }): Promise<FindManyProductOptionResponse> {
    const productOptions: ProductOption[] =
      await this.#productOptionManagementInputPort.findMany(
        this.#toProductOptionFindQuery(call.request),
      );

    return {
      productOptions: productOptions.map(
        (productOption: ProductOption): ProductOptionMessage =>
          this.#toProductOptionMessage(productOption),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ProductOptionFindQueryMessage;
  }): Promise<FindOneProductOptionResponse> {
    const productOption: ProductOption | null =
      await this.#productOptionManagementInputPort.findOne(
        this.#toProductOptionFindQuery(call.request),
      );

    if (productOption === null) {
      return {};
    }

    return { productOption: this.#toProductOptionMessage(productOption) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateProductOptionRequest;
  }): Promise<UpdateProductOptionResponse> {
    const productOption: ProductOption =
      await this.#productOptionManagementInputPort.update({
        id: call.request.id,
        storeId: call.request.storeId,
        title: call.request.title,
        values: call.request.values?.values.map(
          (value: SetProductOptionValue): ProductOptionValueToSet => ({
            id: value.id,
            value: value.value,
          }),
        ),
      });

    return { productOption: this.#toProductOptionMessage(productOption) };
  }

  #toProductOptionFindQuery(
    query: ProductOptionFindQueryMessage,
  ): ProductOptionFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        isExclusive: query.filters?.isExclusive,
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        titleLike: query.filters?.titleLike,
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toProductOptionMessage(productOption: ProductOption): ProductOptionMessage {
    return {
      createdAt: productOption.createdAt,
      id: productOption.id,
      isExclusive: productOption.isExclusive,
      storeId: productOption.storeId,
      title: productOption.title,
      updatedAt: productOption.updatedAt,
      values: productOption.values,
    };
  }
}
