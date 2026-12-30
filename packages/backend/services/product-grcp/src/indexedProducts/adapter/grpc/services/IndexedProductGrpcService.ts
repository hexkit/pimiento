import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type IndexedProduct,
  type IndexedProductFindQuery,
  IndexedProductInputPort,
  type IndexedProductPrice,
  type IndexedProductSort,
  type LowestPriceFilter,
} from '@pimiento/backend-product-application';
import {
  type FindManyIndexedProductResponse,
  type FindOneIndexedProductResponse,
  type IndexedProduct as IndexedProductMessage,
  type IndexedProductFindQuery as IndexedProductFindQueryMessage,
  type IndexedProductPrice as IndexedProductPriceMessage,
  IndexedProductServiceService,
  type LowestPriceFilter as LowestPriceFilterMessage,
  type LowestPriceSort as LowestPriceSortMessage,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';

@Service(IndexedProductServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class IndexedProductGrpcService {
  readonly #indexedProductInputPort: IndexedProductInputPort;

  constructor(
    @inject(IndexedProductInputPort)
    indexedProductInputPort: IndexedProductInputPort,
  ) {
    this.#indexedProductInputPort = indexedProductInputPort;
  }

  @RPC('findMany')
  public async findMany(call: {
    request: IndexedProductFindQueryMessage;
  }): Promise<FindManyIndexedProductResponse> {
    const indexedProducts: IndexedProduct[] =
      await this.#indexedProductInputPort.findMany(
        this.#toIndexedProductFindQuery(call.request),
      );

    return {
      indexedProducts: indexedProducts.map(
        (indexedProduct: IndexedProduct): IndexedProductMessage =>
          this.#toIndexedProductMessage(indexedProduct),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: IndexedProductFindQueryMessage;
  }): Promise<FindOneIndexedProductResponse> {
    const indexedProduct: IndexedProduct | null =
      await this.#indexedProductInputPort.findOne(
        this.#toIndexedProductFindQuery(call.request),
      );

    if (indexedProduct === null) {
      return {};
    }

    return { indexedProduct: this.#toIndexedProductMessage(indexedProduct) };
  }

  #toIndexedProductFindQuery(
    query: IndexedProductFindQueryMessage,
  ): IndexedProductFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        lowestPrice: this.#toLowestPriceFilter(query.filters?.lowestPrice),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        text: query.filters?.text,
      },
      pagination: buildPagination(query.pagination ?? {}),
      sort: this.#toIndexedProductSort(query.lowestPriceSort),
    };
  }

  #toIndexedProductMessage(
    indexedProduct: IndexedProduct,
  ): IndexedProductMessage {
    return {
      createdAt: indexedProduct.createdAt,
      description: indexedProduct.description ?? undefined,
      handle: indexedProduct.handle,
      id: indexedProduct.id,
      lowestPrices: indexedProduct.lowestPrices.map(
        (price: IndexedProductPrice): IndexedProductPriceMessage => ({
          amount: { decimals: price.decimals, value: price.value },
          currencyCode: price.currencyCode,
        }),
      ),
      storeId: indexedProduct.storeId,
      subtitle: indexedProduct.subtitle ?? undefined,
      thumbnail: indexedProduct.thumbnail ?? undefined,
      title: indexedProduct.title,
    };
  }

  #toIndexedProductSort(
    lowestPriceSort: LowestPriceSortMessage | undefined,
  ): IndexedProductSort {
    if (lowestPriceSort === undefined) {
      return { kind: 'relevance' };
    }

    return {
      currencyCode: lowestPriceSort.currencyCode,
      direction: lowestPriceSort.descending ? 'desc' : 'asc',
      kind: 'lowestPrice',
    };
  }

  #toLowestPriceFilter(
    lowestPrice: LowestPriceFilterMessage | undefined,
  ): LowestPriceFilter | undefined {
    if (lowestPrice === undefined) {
      return undefined;
    }

    return {
      currencyCode: lowestPrice.currencyCode,
      maximum: lowestPrice.maximum,
      minimum: lowestPrice.minimum,
    };
  }
}
