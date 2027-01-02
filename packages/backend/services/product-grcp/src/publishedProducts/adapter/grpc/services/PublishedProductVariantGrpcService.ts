import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type LowestPrice,
  type PublishedProductVariant,
  type PublishedProductVariantFindQuery,
  PublishedProductVariantInputPort,
} from '@pimiento/backend-product-application';
import {
  type FindManyPublishedProductVariantResponse,
  type FindOnePublishedProductVariantResponse,
  type LowestPrice as LowestPriceMessage,
  type PublishedProductVariant as PublishedProductVariantMessage,
  type PublishedProductVariantFindQuery as PublishedProductVariantFindQueryMessage,
  PublishedProductVariantServiceService,
} from '@pimiento/backend-product-grpc';
import { inject } from 'inversify';

import { ProductGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';

@Service(PublishedProductVariantServiceService)
@UseErrorFilter(ProductGrpcErrorFilter)
export class PublishedProductVariantGrpcService {
  readonly #publishedProductVariantInputPort: PublishedProductVariantInputPort;

  constructor(
    @inject(PublishedProductVariantInputPort)
    publishedProductVariantInputPort: PublishedProductVariantInputPort,
  ) {
    this.#publishedProductVariantInputPort = publishedProductVariantInputPort;
  }

  @RPC('findMany')
  public async findMany(call: {
    request: PublishedProductVariantFindQueryMessage;
  }): Promise<FindManyPublishedProductVariantResponse> {
    const publishedProductVariants: PublishedProductVariant[] =
      await this.#publishedProductVariantInputPort.findMany(
        this.#toPublishedProductVariantFindQuery(call.request),
      );

    return {
      publishedProductVariants: publishedProductVariants.map(
        (
          publishedProductVariant: PublishedProductVariant,
        ): PublishedProductVariantMessage =>
          this.#toPublishedProductVariantMessage(publishedProductVariant),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: PublishedProductVariantFindQueryMessage;
  }): Promise<FindOnePublishedProductVariantResponse> {
    const publishedProductVariant: PublishedProductVariant | null =
      await this.#publishedProductVariantInputPort.findOne(
        this.#toPublishedProductVariantFindQuery(call.request),
      );

    return publishedProductVariant === null
      ? {}
      : {
          publishedProductVariant: this.#toPublishedProductVariantMessage(
            publishedProductVariant,
          ),
        };
  }

  #toPublishedProductVariantFindQuery(
    query: PublishedProductVariantFindQueryMessage,
  ): PublishedProductVariantFindQuery {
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

  #toPublishedProductVariantMessage(
    publishedProductVariant: PublishedProductVariant,
  ): PublishedProductVariantMessage {
    return {
      id: publishedProductVariant.id,
      imageIds: publishedProductVariant.imageIds,
      lowestPrices: publishedProductVariant.lowestPrices.map(
        (price: LowestPrice): LowestPriceMessage => ({
          amount: { decimals: price.decimals, value: price.value },
          currencyCode: price.currencyCode,
        }),
      ),
      optionValueIds: publishedProductVariant.optionValueIds,
      productId: publishedProductVariant.productId,
      storeId: publishedProductVariant.storeId,
      thumbnail: publishedProductVariant.thumbnail ?? undefined,
      title: publishedProductVariant.title,
    };
  }
}
