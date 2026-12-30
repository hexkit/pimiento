import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { Client } from '@elastic/elasticsearch';
import { parseEnvironment } from '@pimiento/backend-env';

import { IndexedProductFindQueryFixtures } from '../../../application/fixtures/IndexedProductFindQueryFixtures.js';
import { IndexedProductFixtures } from '../../../application/fixtures/IndexedProductFixtures.js';
import { type IndexedProductFindQuery } from '../../../application/models/IndexedProductFindQuery.js';
import { IndexedProductPersistenceUnavailableError } from '../../../application/models/IndexedProductPersistenceUnavailableError.js';
import { productIndexProcessEnvironmentSchema } from '../../../application/schemas/productIndexProcessEnvironmentSchema.js';
import { type IndexedProduct } from '../../../domain/models/IndexedProduct.js';
import { PRODUCT_INDEX_NAME } from '../data/productIndex.js';
import { IndexedProductPersistenceElasticsearchAdapter } from './IndexedProductPersistenceElasticsearchAdapter.js';

const OLDEST_VERSION: number = 1;
const VERSION: number = 1000;
const UNREACHABLE_ELASTICSEARCH_URL: string = 'http://127.0.0.1:1';

describe(IndexedProductPersistenceElasticsearchAdapter, () => {
  let adapter: IndexedProductPersistenceElasticsearchAdapter;
  let client: Client;
  let indexedProductIds: string[];
  let storeId: string;

  async function index(
    version: number,
    ...productsChanges: Partial<IndexedProduct>[]
  ): Promise<IndexedProduct[]> {
    const indexedProducts: IndexedProduct[] = productsChanges.map(
      (changes: Partial<IndexedProduct>): IndexedProduct => ({
        ...IndexedProductFixtures.any,
        description: null,
        id: randomUUID(),
        storeId,
        ...changes,
      }),
    );

    indexedProductIds.push(
      ...indexedProducts.map(
        (indexedProduct: IndexedProduct): string => indexedProduct.id,
      ),
    );

    await adapter.applySnapshot({
      indexedProducts,
      productIds: indexedProducts.map(
        (indexedProduct: IndexedProduct): string => indexedProduct.id,
      ),
      version,
    });
    await refresh();

    return indexedProducts;
  }

  async function refresh(): Promise<void> {
    await client.indices.refresh({ index: PRODUCT_INDEX_NAME });
  }

  async function findTitles(
    changes: Partial<IndexedProductFindQuery>,
  ): Promise<string[]> {
    const indexedProducts: IndexedProduct[] = await adapter.findMany(
      IndexedProductFindQueryFixtures.with({
        ...changes,
        filters: { storeIds: [storeId], ...changes.filters },
      }),
    );

    return indexedProducts.map(
      (indexedProduct: IndexedProduct): string => indexedProduct.title,
    );
  }

  beforeAll(() => {
    client = new Client({
      node: parseEnvironment(productIndexProcessEnvironmentSchema, env)
        .elasticsearchUrl,
    });
    adapter = new IndexedProductPersistenceElasticsearchAdapter(client);
    indexedProductIds = [];
    storeId = randomUUID();
  });

  afterAll(async () => {
    await refresh();
    await client.deleteByQuery({
      index: PRODUCT_INDEX_NAME,
      query: { terms: { id: indexedProductIds } },
    });
    await client.close();
  });

  describe('having products that share words', () => {
    beforeAll(async () => {
      storeId = randomUUID();

      await index(
        VERSION,
        {
          description: 'Hang every shirt, shirt after shirt, in your wardrobe',
          title: 'Wooden hanger',
        },
        { description: 'Soft and light', title: 'Red linen shirt' },
        { description: 'Spain at its best', title: 'Jamón ibérico' },
        { description: 'Grown under the sun', title: 'Tomato seeds' },
        { description: null, title: "Women's dress" },
        { description: null, title: 'Kids’ wool hat' },
      );
    });

    it.each<[string, string, string[]]>([
      [
        'a word of a title and a description',
        'shirt',
        ['Red linen shirt', 'Wooden hanger'],
      ],
      ['a word with a typo', 'shrit', ['Red linen shirt', 'Wooden hanger']],
      ['two words with typos', 'red linnen', ['Red linen shirt']],
      ['a word without its accent', 'jamon', ['Jamón ibérico']],
      ['the start of a word', 'tom', ['Tomato seeds']],
      [
        'a word with a typo and the start of another',
        'tomatto se',
        ['Tomato seeds'],
      ],
      ['a word of a possessive title', 'women dress', ["Women's dress"]],
      ['a possessive', "women's dress", ["Women's dress"]],
      [
        'a possessive without its apostrophe',
        'womens dress',
        ["Women's dress"],
      ],
      ['a plural of a possessive title', 'kids hat', ['Kids’ wool hat']],
      [
        'words of the title and the description',
        'hanger shirt',
        ['Wooden hanger'],
      ],
      ['a word of no product', 'bicycle', []],
    ])(
      'should find by %s, the title first',
      async (_: string, text: string, expected: string[]) => {
        await expect(findTitles({ filters: { text } })).resolves.toStrictEqual(
          expected,
        );
      },
    );
  });

  describe('having products with prices in two currencies', () => {
    beforeAll(async () => {
      storeId = randomUUID();

      await index(
        VERSION,
        {
          lowestPrices: [
            { currencyCode: 'eur', decimals: 2, value: 1000n },
            { currencyCode: 'usd', decimals: 2, value: 5000n },
          ],
          title: 'Ten euros',
        },
        {
          lowestPrices: [{ currencyCode: 'eur', decimals: 0, value: 20n }],
          title: 'Twenty euros',
        },
        {
          lowestPrices: [{ currencyCode: 'usd', decimals: 2, value: 100n }],
          title: 'One dollar',
        },
      );
    });

    it.each<['asc' | 'desc', string[]]>([
      ['asc', ['Ten euros', 'Twenty euros', 'One dollar']],
      ['desc', ['Twenty euros', 'Ten euros', 'One dollar']],
    ])(
      'should sort by price %s, the products without a price in the currency last',
      async (direction: 'asc' | 'desc', expected: string[]) => {
        await expect(
          findTitles({
            sort: { currencyCode: 'eur', direction, kind: 'lowestPrice' },
          }),
        ).resolves.toStrictEqual(expected);
      },
    );

    it('should filter by the prices of the currency, limits included', async () => {
      await expect(
        findTitles({
          filters: {
            lowestPrice: {
              currencyCode: 'eur',
              maximum: { decimals: 2, value: 1000n },
              minimum: { decimals: 2, value: 100n },
            },
          },
        }),
      ).resolves.toStrictEqual(['Ten euros']);
    });

    it('should answer each page', async () => {
      await expect(
        findTitles({
          pagination: { page: 2, pageSize: 2 },
          sort: { currencyCode: 'eur', direction: 'asc', kind: 'lowestPrice' },
        }),
      ).resolves.toStrictEqual(['One dollar']);
    });
  });

  describe('having products of another store', () => {
    describe('when found by store', () => {
      let result: string[];

      beforeAll(async () => {
        storeId = randomUUID();

        await index(
          VERSION,
          { storeId: randomUUID(), title: 'Of another store' },
          { title: 'Of the store' },
        );

        result = await findTitles({});
      });

      it('should answer only the products of the store', () => {
        expect(result).toStrictEqual(['Of the store']);
      });
    });
  });

  describe('having an indexed product', () => {
    describe('when it is found', () => {
      let expected: IndexedProduct;
      let result: IndexedProduct | null;

      beforeAll(async () => {
        [expected] = (await index(VERSION, {})) as [IndexedProduct];

        result = await adapter.findOne(
          IndexedProductFindQueryFixtures.with({
            filters: { ids: [expected.id] },
          }),
        );
      });

      it('should answer what was indexed', () => {
        expect(result).toStrictEqual(expected);
      });
    });

    describe('when an older snapshot is applied', () => {
      let result: IndexedProduct | null;

      beforeAll(async () => {
        const [{ id }]: [IndexedProduct] = (await index(VERSION, {
          title: 'New title',
        })) as [IndexedProduct];

        await index(VERSION - 1, { id, title: 'Old title' });

        result = await adapter.findOne(
          IndexedProductFindQueryFixtures.with({
            filters: { ids: [id] },
          }),
        );
      });

      it('should keep the newer product', () => {
        expect(result?.title).toBe('New title');
      });
    });

    describe('when a snapshot removes it, and an older snapshot is applied later', () => {
      let result: IndexedProduct | null;

      beforeAll(async () => {
        const [{ id }]: [IndexedProduct] = (await index(VERSION, {})) as [
          IndexedProduct,
        ];

        await adapter.applySnapshot({
          indexedProducts: [],
          productIds: [id],
          version: VERSION + 2,
        });
        await index(VERSION + 1, { id });

        result = await adapter.findOne(
          IndexedProductFindQueryFixtures.with({
            filters: { ids: [id] },
          }),
        );
      });

      it('should not find the product', () => {
        expect(result).toBeNull();
      });
    });

    describe('when the products older than a version are deleted', () => {
      let result: string[];

      beforeAll(async () => {
        storeId = randomUUID();

        await index(OLDEST_VERSION, { title: 'Older' });
        await index(OLDEST_VERSION + 1, { title: 'Newer' });
        await adapter.deleteOlderThan(OLDEST_VERSION + 1);
        await refresh();

        result = await findTitles({});
      });

      it('should keep the others', () => {
        expect(result).toStrictEqual(['Newer']);
      });
    });
  });

  describe('having no reachable Elasticsearch', () => {
    describe('when products are found', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const unreachableClient: Client = new Client({
          maxRetries: 0,
          node: UNREACHABLE_ELASTICSEARCH_URL,
        });

        try {
          await new IndexedProductPersistenceElasticsearchAdapter(
            unreachableClient,
          ).findMany(IndexedProductFindQueryFixtures.any);
        } catch (error: unknown) {
          thrown = error;
        } finally {
          await unreachableClient.close();
        }
      });

      it('should throw an IndexedProductPersistenceUnavailableError', () => {
        expect(IndexedProductPersistenceUnavailableError.is(thrown)).toBe(true);
      });
    });
  });
});
