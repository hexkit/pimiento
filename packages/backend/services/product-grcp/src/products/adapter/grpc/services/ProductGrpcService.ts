import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type ClassifiedProduct,
  type ProductFindQuery,
  ProductManagementInputPort,
  type ProductToCreate,
  ProductInvalidError,
  type ProductOptionToSet,
  ProductStatus,
} from '@pimiento/backend-product-application';
import {
  type CreateProduct,
  type CreateManyProductRequest,
  type CreateManyProductResponse,
  type DeleteManyProductRequest,
  type DeleteManyProductResponse,
  type FindManyProductResponse,
  type FindOneProductResponse,
  type Product as ProductMessage,
  type ProductFindQuery as ProductFindQueryMessage,
  ProductServiceService,
  type UpdateProductRequest,
  type UpdateProductResponse,
  type SetProductOptionSelection,
  type ProductStatus as ProductStatusMessage,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';
import { buildProductAttributesMessage } from '../calculations/buildProductAttributesMessage.js';
import { readNullable } from '../calculations/readNullable.js';
import { readProductAttributes } from '../calculations/readProductAttributes.js';
import { readProductAttributesChanges } from '../calculations/readProductAttributesChanges.js';
import { readProductStatus } from '../calculations/readProductStatus.js';
import { PRODUCT_STATUS_MESSAGES } from '../data/productStatusMessages.js';

@Service(ProductServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class ProductGrpcService {
  readonly #productManagementInputPort: ProductManagementInputPort;

  constructor(
    @inject(ProductManagementInputPort)
    productManagementInputPort: ProductManagementInputPort,
  ) {
    this.#productManagementInputPort = productManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyProductRequest;
  }): Promise<CreateManyProductResponse> {
    const products: ClassifiedProduct[] =
      await this.#productManagementInputPort.createMany({
        products: call.request.products.map(
          (product: CreateProduct): ProductToCreate =>
            this.#toProductToCreate(product),
        ),
        storeId: call.request.storeId,
      });

    return {
      products: products.map((product: ClassifiedProduct): ProductMessage =>
        this.#toProductMessage(product),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyProductRequest;
  }): Promise<DeleteManyProductResponse> {
    await this.#productManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ProductFindQueryMessage;
  }): Promise<FindManyProductResponse> {
    const products: ClassifiedProduct[] =
      await this.#productManagementInputPort.findMany(
        this.#toProductFindQuery(call.request),
      );

    return {
      products: products.map((product: ClassifiedProduct): ProductMessage =>
        this.#toProductMessage(product),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ProductFindQueryMessage;
  }): Promise<FindOneProductResponse> {
    const product: ClassifiedProduct | null =
      await this.#productManagementInputPort.findOne(
        this.#toProductFindQuery(call.request),
      );

    if (product === null) {
      return {};
    }

    return { product: this.#toProductMessage(product) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateProductRequest;
  }): Promise<UpdateProductResponse> {
    const product: ClassifiedProduct =
      await this.#productManagementInputPort.update({
        ...readProductAttributesChanges(call.request),
        categoryIds: call.request.categoryIds?.values,
        categoryIdsToAdd: call.request.categoryIdsToAdd,
        categoryIdsToRemove: call.request.categoryIdsToRemove,
        description: readNullable(call.request.description),
        handle: call.request.handle,
        id: call.request.id,
        imageUrls: call.request.imageUrls?.values,
        options:
          call.request.options === undefined
            ? undefined
            : this.#toProductOptionsToSet(call.request.options.values),
        shippingProfileId: readNullable(call.request.shippingProfileId),
        status:
          call.request.status === undefined
            ? undefined
            : readProductStatus(call.request.status),
        storeId: call.request.storeId,
        subtitle: readNullable(call.request.subtitle),
        tagIds: call.request.tagIds?.values,
        tagIdsToAdd: call.request.tagIdsToAdd,
        tagIdsToRemove: call.request.tagIdsToRemove,
        thumbnail: readNullable(call.request.thumbnail),
        title: call.request.title,
        typeId: readNullable(call.request.typeId),
      });

    return { product: this.#toProductMessage(product) };
  }

  #toProductToCreate(product: CreateProduct): ProductToCreate {
    return {
      ...readProductAttributes(product),
      categoryIds: product.categoryIds,
      description: product.description ?? null,
      handle: product.handle ?? null,
      imageUrls: product.imageUrls,
      options: this.#toProductOptionsToSet(product.options),
      shippingProfileId: product.shippingProfileId ?? null,
      status: readProductStatus(product.status) ?? ProductStatus.draft,
      subtitle: product.subtitle ?? null,
      tagIds: product.tagIds,
      thumbnail: product.thumbnail ?? null,
      title: product.title,
      typeId: product.typeId ?? null,
    };
  }

  #toProductOptionsToSet(
    options: readonly SetProductOptionSelection[],
  ): ProductOptionToSet[] {
    return options.map(
      (option: SetProductOptionSelection): ProductOptionToSet => {
        switch (option.selection?.$case) {
          case 'existing':
            return {
              kind: 'existing',
              optionId: option.selection.existing.optionId,
              valueIds: option.selection.existing.valueIds,
            };
          case 'exclusive':
            return {
              kind: 'exclusive',
              title: option.selection.exclusive.title,
              values: option.selection.exclusive.values,
            };
          case undefined:
            throw new ProductInvalidError();
        }
      },
    );
  }

  #toProductFindQuery(query: ProductFindQueryMessage): ProductFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        statuses: readRepeatedFilter(query.filters?.statuses)?.flatMap(
          (status: ProductStatusMessage): ProductStatus[] => {
            const productStatus: ProductStatus | undefined =
              readProductStatus(status);
            return productStatus === undefined ? [] : [productStatus];
          },
        ),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        titleLike: query.filters?.titleLike,
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toProductMessage(product: ClassifiedProduct): ProductMessage {
    return {
      ...buildProductAttributesMessage(product),
      categoryIds: product.categoryIds,
      createdAt: product.createdAt,
      description: product.description ?? undefined,
      effectiveTaxClass: product.effectiveTaxClass ?? undefined,
      handle: product.handle,
      id: product.id,
      images: product.images,
      options: product.options,
      shippingProfileId: product.shippingProfileId ?? undefined,
      status: PRODUCT_STATUS_MESSAGES[product.status],
      storeId: product.storeId,
      subtitle: product.subtitle ?? undefined,
      tagIds: product.tagIds,
      thumbnail: product.thumbnail ?? undefined,
      title: product.title,
      typeId: product.typeId ?? undefined,
      updatedAt: product.updatedAt,
    };
  }
}
