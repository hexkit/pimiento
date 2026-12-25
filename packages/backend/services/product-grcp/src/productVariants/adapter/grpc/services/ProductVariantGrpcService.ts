import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type ProductVariant,
  type ProductVariantFindQuery,
  ProductVariantManagementInputPort,
  type ProductVariantToCreate,
  type PriceSetToCreate,
  type PriceToCreate,
} from '@pimiento/backend-product-application';
import {
  type CreateProductVariant,
  type CreateManyProductVariantRequest,
  type CreateManyProductVariantResponse,
  type DeleteManyProductVariantRequest,
  type DeleteManyProductVariantResponse,
  type FindManyProductVariantResponse,
  type FindOneProductVariantResponse,
  type ProductVariant as ProductVariantMessage,
  type ProductVariantFindQuery as ProductVariantFindQueryMessage,
  ProductVariantServiceService,
  type UpdateProductVariantRequest,
  type UpdateProductVariantResponse,
  type ProductVariantPrice,
  type ProductVariantPriceSet,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';
import { buildProductAttributesMessage } from '../../../../products/adapter/grpc/calculations/buildProductAttributesMessage.js';
import { readNullable } from '../../../../products/adapter/grpc/calculations/readNullable.js';
import { readProductAttributes } from '../../../../products/adapter/grpc/calculations/readProductAttributes.js';
import { readProductAttributesChanges } from '../../../../products/adapter/grpc/calculations/readProductAttributesChanges.js';

const DEFAULT_RANK: number = 0;

@Service(ProductVariantServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class ProductVariantGrpcService {
  readonly #productVariantManagementInputPort: ProductVariantManagementInputPort;

  constructor(
    @inject(ProductVariantManagementInputPort)
    productVariantManagementInputPort: ProductVariantManagementInputPort,
  ) {
    this.#productVariantManagementInputPort = productVariantManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyProductVariantRequest;
  }): Promise<CreateManyProductVariantResponse> {
    const productVariants: ProductVariant[] =
      await this.#productVariantManagementInputPort.createMany({
        productId: call.request.productId,
        productVariants: call.request.productVariants.map(
          (productVariant: CreateProductVariant): ProductVariantToCreate =>
            this.#toProductVariantToCreate(productVariant),
        ),
        storeId: call.request.storeId,
      });

    return {
      productVariants: productVariants.map(
        (productVariant: ProductVariant): ProductVariantMessage =>
          this.#toProductVariantMessage(productVariant),
      ),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyProductVariantRequest;
  }): Promise<DeleteManyProductVariantResponse> {
    await this.#productVariantManagementInputPort.deleteMany({
      ids: call.request.ids,
      productId: call.request.productId,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: ProductVariantFindQueryMessage;
  }): Promise<FindManyProductVariantResponse> {
    const productVariants: ProductVariant[] =
      await this.#productVariantManagementInputPort.findMany(
        this.#toProductVariantFindQuery(call.request),
      );

    return {
      productVariants: productVariants.map(
        (productVariant: ProductVariant): ProductVariantMessage =>
          this.#toProductVariantMessage(productVariant),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: ProductVariantFindQueryMessage;
  }): Promise<FindOneProductVariantResponse> {
    const productVariant: ProductVariant | null =
      await this.#productVariantManagementInputPort.findOne(
        this.#toProductVariantFindQuery(call.request),
      );

    if (productVariant === null) {
      return {};
    }

    return { productVariant: this.#toProductVariantMessage(productVariant) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateProductVariantRequest;
  }): Promise<UpdateProductVariantResponse> {
    const productVariant: ProductVariant =
      await this.#productVariantManagementInputPort.update({
        ...readProductAttributesChanges(call.request),
        barcode: readNullable(call.request.barcode),
        ean: readNullable(call.request.ean),
        id: call.request.id,
        imageIds: call.request.imageIds?.values,
        optionValueIds: call.request.optionValueIds?.values,
        priceSet:
          call.request.priceSet === undefined
            ? undefined
            : this.#toPriceSetToCreate(call.request.priceSet),
        productId: call.request.productId,
        rank: call.request.rank,
        sku: readNullable(call.request.sku),
        storeId: call.request.storeId,
        thumbnail: readNullable(call.request.thumbnail),
        title: call.request.title,
        upc: readNullable(call.request.upc),
      });

    return { productVariant: this.#toProductVariantMessage(productVariant) };
  }

  #toProductVariantToCreate(
    productVariant: CreateProductVariant,
  ): ProductVariantToCreate {
    return {
      ...readProductAttributes(productVariant),
      barcode: productVariant.barcode ?? null,
      ean: productVariant.ean ?? null,
      imageIds: productVariant.imageIds,
      optionValueIds: productVariant.optionValueIds,
      priceSet: this.#toPriceSetToCreate(
        productVariant.priceSet ?? { prices: [] },
      ),
      rank: productVariant.rank ?? DEFAULT_RANK,
      sku: productVariant.sku ?? null,
      thumbnail: productVariant.thumbnail ?? null,
      title: productVariant.title,
      upc: productVariant.upc ?? null,
    };
  }

  #toPriceSetToCreate(priceSet: ProductVariantPriceSet): PriceSetToCreate {
    return {
      prices: priceSet.prices.map(
        (price: ProductVariantPrice): PriceToCreate => ({
          currencyCode: price.currencyCode,
          decimals: price.decimals,
          value: price.value,
        }),
      ),
    };
  }

  #toProductVariantFindQuery(
    query: ProductVariantFindQueryMessage,
  ): ProductVariantFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        productIds: readRepeatedFilter(query.filters?.productIds),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toProductVariantMessage(
    productVariant: ProductVariant,
  ): ProductVariantMessage {
    return {
      ...buildProductAttributesMessage(productVariant),
      barcode: productVariant.barcode ?? undefined,
      createdAt: productVariant.createdAt,
      ean: productVariant.ean ?? undefined,
      id: productVariant.id,
      imageIds: productVariant.imageIds,
      optionValueIds: productVariant.optionValueIds,
      priceSetId: productVariant.priceSetId,
      productId: productVariant.productId,
      rank: productVariant.rank,
      sku: productVariant.sku ?? undefined,
      storeId: productVariant.storeId,
      thumbnail: productVariant.thumbnail ?? undefined,
      title: productVariant.title,
      upc: productVariant.upc ?? undefined,
      updatedAt: productVariant.updatedAt,
    };
  }
}
