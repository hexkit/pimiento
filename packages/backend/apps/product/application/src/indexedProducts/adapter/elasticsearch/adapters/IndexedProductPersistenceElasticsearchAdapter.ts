import 'reflect-metadata';

import { Client, errors, type estypes } from '@elastic/elasticsearch';
import { inject, injectable } from 'inversify';

import { type IndexedProductFindQuery } from '../../../application/models/IndexedProductFindQuery.js';
import { IndexedProductPersistenceUnavailableError } from '../../../application/models/IndexedProductPersistenceUnavailableError.js';
import { type IndexedProductsSnapshot } from '../../../application/models/IndexedProductsSnapshot.js';
import { type IndexedProductPersistenceOutputPort } from '../../../application/ports/IndexedProductPersistenceOutputPort.js';
import { type IndexedProduct } from '../../../domain/models/IndexedProduct.js';
import { type IndexedProductPrice } from '../../../domain/models/IndexedProductPrice.js';
import { QueryContainerFromFindFiltersBuilder } from '../builders/QueryContainerFromFindFiltersBuilder.js';
import { SortFromIndexedProductSortBuilder } from '../builders/SortFromIndexedProductSortBuilder.js';
import { isElasticsearchUnavailableError } from '../calculations/isElasticsearchUnavailableError.js';
import { isElasticsearchUnavailableStatus } from '../calculations/isElasticsearchUnavailableStatus.js';
import { toNumericAmount } from '../calculations/toNumericAmount.js';
import {
  PRODUCT_INDEX_NAME,
  productIndexMappings,
  productIndexSettings,
} from '../data/productIndex.js';
import {
  type IndexedProductDocument,
  type IndexedProductPriceDocument,
} from '../models/IndexedProductDocument.js';

const INDEX_ALREADY_EXISTS_ERROR_TYPE: string =
  'resource_already_exists_exception';
const MAINTENANCE_TIMEOUT_MILLISECONDS: number = 60000;
const NEWER_VERSION_STATUS: number = 409;
const VERSION_TYPE: estypes.VersionType = 'external_gte';

type BulkOperation =
  | IndexedProductDocument
  | NonNullable<estypes.BulkOperationContainer>;

@injectable()
export class IndexedProductPersistenceElasticsearchAdapter implements IndexedProductPersistenceOutputPort {
  readonly #client: Client;
  readonly #queryContainerBuilder: QueryContainerFromFindFiltersBuilder =
    new QueryContainerFromFindFiltersBuilder();
  readonly #sortBuilder: SortFromIndexedProductSortBuilder =
    new SortFromIndexedProductSortBuilder();

  constructor(
    @inject(Client)
    client: Client,
  ) {
    this.#client = client;
  }

  public async applySnapshot(snapshot: IndexedProductsSnapshot): Promise<void> {
    if (snapshot.productIds.length === 0) {
      return;
    }

    await this.#run(async (): Promise<void> => {
      await this.#createIndexIfMissing();

      this.#assertApplied(
        await this.#client.bulk<IndexedProductDocument>({
          index: PRODUCT_INDEX_NAME,
          operations: this.#toBulkOperations(snapshot),
        }),
      );
    });
  }

  public async deleteOlderThan(version: number): Promise<void> {
    await this.#run(async (): Promise<void> => {
      await this.#client.deleteByQuery(
        {
          conflicts: 'proceed',
          ignore_unavailable: true,
          index: PRODUCT_INDEX_NAME,
          query: { range: { version: { lt: version } } },
        },
        { requestTimeout: MAINTENANCE_TIMEOUT_MILLISECONDS },
      );
    });
  }

  public async findMany({
    filters,
    pagination,
    sort,
  }: IndexedProductFindQuery): Promise<IndexedProduct[]> {
    const response: estypes.SearchResponse<IndexedProductDocument> =
      await this.#run(
        async (): Promise<estypes.SearchResponse<IndexedProductDocument>> =>
          this.#client.search<IndexedProductDocument>({
            from: (pagination.page - 1) * pagination.pageSize,
            ignore_unavailable: true,
            index: PRODUCT_INDEX_NAME,
            query: this.#queryContainerBuilder.build(filters),
            size: pagination.pageSize,
            sort: this.#sortBuilder.build(sort),
            track_total_hits: false,
          }),
      );

    return response.hits.hits.map(
      (hit: estypes.SearchHit<IndexedProductDocument>): IndexedProduct =>
        this.#toIndexedProduct(hit._source as IndexedProductDocument),
    );
  }

  public async findOne(
    query: IndexedProductFindQuery,
  ): Promise<IndexedProduct | null> {
    const [indexedProduct]: IndexedProduct[] = await this.findMany(query);

    return indexedProduct ?? null;
  }

  #assertApplied(response: estypes.BulkResponse): void {
    const failure: estypes.BulkResponseItem | undefined = response.items
      .flatMap((item): estypes.BulkResponseItem[] => Object.values(item))
      .find(
        (item: estypes.BulkResponseItem): boolean =>
          item.error !== undefined && item.status !== NEWER_VERSION_STATUS,
      );

    if (failure === undefined) {
      return;
    }

    if (isElasticsearchUnavailableStatus(failure.status)) {
      throw new IndexedProductPersistenceUnavailableError(failure.error);
    }

    throw new Error(
      `Elasticsearch refused the product ${String(failure._id)}: ${String(failure.error?.reason)}`,
    );
  }

  async #createIndexIfMissing(): Promise<void> {
    if (await this.#client.indices.exists({ index: PRODUCT_INDEX_NAME })) {
      return;
    }

    try {
      await this.#client.indices.create(
        {
          index: PRODUCT_INDEX_NAME,
          mappings: productIndexMappings,
          settings: productIndexSettings,
        },
        { requestTimeout: MAINTENANCE_TIMEOUT_MILLISECONDS },
      );
    } catch (error: unknown) {
      if (!this.#isIndexAlreadyExistsError(error)) {
        throw error;
      }
    }
  }

  #isIndexAlreadyExistsError(error: unknown): boolean {
    return (
      error instanceof errors.ResponseError &&
      error.message.includes(INDEX_ALREADY_EXISTS_ERROR_TYPE)
    );
  }

  async #run<TResult>(operation: () => Promise<TResult>): Promise<TResult> {
    try {
      return await operation();
    } catch (error: unknown) {
      if (isElasticsearchUnavailableError(error)) {
        throw new IndexedProductPersistenceUnavailableError(error);
      }

      throw error;
    }
  }

  #toBulkOperations({
    indexedProducts,
    productIds,
    version,
  }: IndexedProductsSnapshot): BulkOperation[] {
    const indexedProductIds: ReadonlySet<string> = new Set(
      indexedProducts.map(
        (indexedProduct: IndexedProduct): string => indexedProduct.id,
      ),
    );

    return [
      ...indexedProducts.flatMap(
        (indexedProduct: IndexedProduct): BulkOperation[] => [
          {
            index: {
              _id: indexedProduct.id,
              version,
              version_type: VERSION_TYPE,
            },
          },
          this.#toDocument(indexedProduct, version),
        ],
      ),
      ...productIds
        .filter(
          (productId: string): boolean => !indexedProductIds.has(productId),
        )
        .map((productId: string): BulkOperation => ({
          delete: { _id: productId, version, version_type: VERSION_TYPE },
        })),
    ];
  }

  #toDocument(
    indexedProduct: IndexedProduct,
    version: number,
  ): IndexedProductDocument {
    return {
      createdAt: indexedProduct.createdAt.toISOString(),
      description: indexedProduct.description,
      handle: indexedProduct.handle,
      id: indexedProduct.id,
      lowestPrices: indexedProduct.lowestPrices.map(
        (price: IndexedProductPrice): IndexedProductPriceDocument => ({
          amount: toNumericAmount(price),
          currencyCode: price.currencyCode,
          decimals: price.decimals,
          value: price.value.toString(),
        }),
      ),
      storeId: indexedProduct.storeId,
      subtitle: indexedProduct.subtitle,
      thumbnail: indexedProduct.thumbnail,
      title: indexedProduct.title,
      version,
    };
  }

  #toIndexedProduct(document: IndexedProductDocument): IndexedProduct {
    return {
      createdAt: new Date(document.createdAt),
      description: document.description,
      handle: document.handle,
      id: document.id,
      lowestPrices: document.lowestPrices.map(
        (price: IndexedProductPriceDocument): IndexedProductPrice => ({
          currencyCode: price.currencyCode,
          decimals: price.decimals,
          value: BigInt(price.value),
        }),
      ),
      storeId: document.storeId,
      subtitle: document.subtitle,
      thumbnail: document.thumbnail,
      title: document.title,
    };
  }
}
