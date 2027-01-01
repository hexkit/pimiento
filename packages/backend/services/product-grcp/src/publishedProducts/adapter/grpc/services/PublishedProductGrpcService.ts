import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { DEFAULT_PAGE } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type PublishedProduct,
  type PublishedProductFindQuery,
  PublishedProductInputPort,
} from '@pimiento/backend-product-application';
import {
  type FindManyPublishedProductResponse,
  type FindOnePublishedProductResponse,
  type PublishedProduct as PublishedProductMessage,
  type PublishedProductFindQuery as PublishedProductFindQueryMessage,
  PublishedProductServiceService,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';

const DEFAULT_PUBLISHED_PRODUCT_PAGE_SIZE: number = 5;

@Service(PublishedProductServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class PublishedProductGrpcService {
  readonly #publishedProductInputPort: PublishedProductInputPort;

  constructor(
    @inject(PublishedProductInputPort)
    publishedProductInputPort: PublishedProductInputPort,
  ) {
    this.#publishedProductInputPort = publishedProductInputPort;
  }

  @RPC('findMany')
  public async findMany(call: {
    request: PublishedProductFindQueryMessage;
  }): Promise<FindManyPublishedProductResponse> {
    const publishedProducts: PublishedProduct[] =
      await this.#publishedProductInputPort.findMany(
        this.#toPublishedProductFindQuery(call.request),
      );

    return {
      publishedProducts: publishedProducts.map(
        (publishedProduct: PublishedProduct): PublishedProductMessage =>
          this.#toPublishedProductMessage(publishedProduct),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: PublishedProductFindQueryMessage;
  }): Promise<FindOnePublishedProductResponse> {
    const publishedProduct: PublishedProduct | null =
      await this.#publishedProductInputPort.findOne(
        this.#toPublishedProductFindQuery(call.request),
      );

    return publishedProduct === null
      ? {}
      : {
          publishedProduct: this.#toPublishedProductMessage(publishedProduct),
        };
  }

  #toPublishedProductFindQuery(
    query: PublishedProductFindQueryMessage,
  ): PublishedProductFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination: {
        page: query.pagination?.page ?? DEFAULT_PAGE,
        pageSize:
          query.pagination?.pageSize ?? DEFAULT_PUBLISHED_PRODUCT_PAGE_SIZE,
      },
    };
  }

  #toPublishedProductMessage(
    publishedProduct: PublishedProduct,
  ): PublishedProductMessage {
    return {
      description: publishedProduct.description ?? undefined,
      handle: publishedProduct.handle,
      id: publishedProduct.id,
      images: publishedProduct.images,
      isShippable: publishedProduct.isShippable,
      options: publishedProduct.options,
      storeId: publishedProduct.storeId,
      subtitle: publishedProduct.subtitle ?? undefined,
      thumbnail: publishedProduct.thumbnail ?? undefined,
      title: publishedProduct.title,
    };
  }
}
