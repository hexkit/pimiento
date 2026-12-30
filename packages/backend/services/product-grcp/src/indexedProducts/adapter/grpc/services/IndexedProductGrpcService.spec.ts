import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type IndexedProduct,
  type IndexedProductFindQuery,
  type IndexedProductInputPort,
} from '@pimiento/backend-product-application';
import {
  type IndexedProduct as IndexedProductMessage,
  type IndexedProductFindQuery as IndexedProductFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { IndexedProductGrpcService } from './IndexedProductGrpcService.js';

const ENTITY_FIXTURE: IndexedProduct = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  description: 'A light shirt',
  handle: 'linen-shirt',
  id: '10000000-0000-4000-8000-000000000001',
  lowestPrices: [{ currencyCode: 'eur', decimals: 2, value: 1999n }],
  storeId: '10000000-0000-4000-8000-000000000002',
  subtitle: 'For the summer',
  thumbnail: 'https://cdn.example.com/thumbnail.png',
  title: 'Linen shirt',
};
const MESSAGE_FIXTURE: IndexedProductMessage = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  description: 'A light shirt',
  handle: 'linen-shirt',
  id: '10000000-0000-4000-8000-000000000001',
  lowestPrices: [
    { amount: { decimals: 2, value: 1999n }, currencyCode: 'eur' },
  ],
  storeId: '10000000-0000-4000-8000-000000000002',
  subtitle: 'For the summer',
  thumbnail: 'https://cdn.example.com/thumbnail.png',
  title: 'Linen shirt',
};
const EMPTY_QUERY_MESSAGE_FIXTURE: IndexedProductFindQueryMessage = {};
const DEFAULT_QUERY_FIXTURE: IndexedProductFindQuery = {
  filters: {
    ids: undefined,
    lowestPrice: undefined,
    storeIds: undefined,
    text: undefined,
  },
  pagination: { page: 1, pageSize: 10 },
  sort: { kind: 'relevance' },
};

describe(IndexedProductGrpcService, () => {
  let inputPortMock: Mocked<IndexedProductInputPort>;
  let indexedProductGrpcService: IndexedProductGrpcService;

  beforeAll(() => {
    inputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<IndexedProductInputPort>
    > as Mocked<IndexedProductInputPort>;

    indexedProductGrpcService = new IndexedProductGrpcService(inputPortMock);
  });

  describe('.findMany', () => {
    describe.each<
      [string, IndexedProductFindQueryMessage, IndexedProductFindQuery]
    >([
      ['an empty query', EMPTY_QUERY_MESSAGE_FIXTURE, DEFAULT_QUERY_FIXTURE],
      [
        'every filter and a descending price sort',
        {
          filters: {
            ids: [ENTITY_FIXTURE.id],
            lowestPrice: {
              currencyCode: 'eur',
              maximum: { decimals: 0, value: 20n },
              minimum: { decimals: 2, value: 1050n },
            },
            storeIds: [ENTITY_FIXTURE.storeId],
            text: 'shirt',
          },
          lowestPriceSort: { currencyCode: 'eur', descending: true },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: [ENTITY_FIXTURE.id],
            lowestPrice: {
              currencyCode: 'eur',
              maximum: { decimals: 0, value: 20n },
              minimum: { decimals: 2, value: 1050n },
            },
            storeIds: [ENTITY_FIXTURE.storeId],
            text: 'shirt',
          },
          pagination: { page: 2, pageSize: 5 },
          sort: { currencyCode: 'eur', direction: 'desc', kind: 'lowestPrice' },
        },
      ],
      [
        'an ascending price sort',
        { lowestPriceSort: { currencyCode: 'eur', descending: false } },
        {
          filters: DEFAULT_QUERY_FIXTURE.filters,
          pagination: DEFAULT_QUERY_FIXTURE.pagination,
          sort: { currencyCode: 'eur', direction: 'asc', kind: 'lowestPrice' },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        requestFixture: IndexedProductFindQueryMessage,
        expectedQuery: IndexedProductFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            inputPortMock.findMany.mockResolvedValueOnce([ENTITY_FIXTURE]);

            result = await indexedProductGrpcService.findMany({
              request: requestFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find the products', () => {
            expect(inputPortMock.findMany).toHaveBeenCalledExactlyOnceWith(
              expectedQuery,
            );
          });

          it('should return the products', () => {
            expect(result).toStrictEqual({
              indexedProducts: [MESSAGE_FIXTURE],
            });
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe.each<[string, IndexedProduct | null, object]>([
      ['no product matches', null, {}],
      [
        'a product matches',
        ENTITY_FIXTURE,
        { indexedProduct: MESSAGE_FIXTURE },
      ],
      [
        'a product without optional fields matches',
        {
          ...ENTITY_FIXTURE,
          description: null,
          subtitle: null,
          thumbnail: null,
        },
        {
          indexedProduct: {
            ...MESSAGE_FIXTURE,
            description: undefined,
            subtitle: undefined,
            thumbnail: undefined,
          },
        },
      ],
    ])(
      'when called, and %s',
      (_: string, productFixture: IndexedProduct | null, expected: object) => {
        let result: unknown;

        beforeAll(async () => {
          inputPortMock.findOne.mockResolvedValueOnce(productFixture);

          result = await indexedProductGrpcService.findOne({
            request: EMPTY_QUERY_MESSAGE_FIXTURE,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the product', () => {
          expect(inputPortMock.findOne).toHaveBeenCalledExactlyOnceWith(
            DEFAULT_QUERY_FIXTURE,
          );
        });

        it('should return the answer', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
