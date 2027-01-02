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
  type PublishedProductVariant,
  type PublishedProductVariantFindQuery,
  type PublishedProductVariantInputPort,
} from '@pimiento/backend-product-application';
import {
  type PublishedProductVariant as PublishedProductVariantMessage,
  type PublishedProductVariantFindQuery as PublishedProductVariantFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { PublishedProductVariantGrpcService } from './PublishedProductVariantGrpcService.js';

const ENTITY_FIXTURE: PublishedProductVariant = {
  id: '20000000-0000-4000-8000-000000000001',
  imageIds: ['20000000-0000-4000-8000-000000000004'],
  lowestPrices: [{ currencyCode: 'eur', decimals: 2, value: 1999n }],
  optionValueIds: ['20000000-0000-4000-8000-000000000005'],
  productId: '20000000-0000-4000-8000-000000000002',
  storeId: '20000000-0000-4000-8000-000000000003',
  thumbnail: 'https://cdn.example.com/s.png',
  title: 'Linen shirt S',
};
const MESSAGE_FIXTURE: PublishedProductVariantMessage = {
  id: '20000000-0000-4000-8000-000000000001',
  imageIds: ['20000000-0000-4000-8000-000000000004'],
  lowestPrices: [
    { amount: { decimals: 2, value: 1999n }, currencyCode: 'eur' },
  ],
  optionValueIds: ['20000000-0000-4000-8000-000000000005'],
  productId: '20000000-0000-4000-8000-000000000002',
  storeId: '20000000-0000-4000-8000-000000000003',
  thumbnail: 'https://cdn.example.com/s.png',
  title: 'Linen shirt S',
};
const EMPTY_QUERY_MESSAGE_FIXTURE: PublishedProductVariantFindQueryMessage = {};
const DEFAULT_QUERY_FIXTURE: PublishedProductVariantFindQuery = {
  filters: { ids: undefined, productIds: undefined, storeIds: undefined },
  pagination: undefined,
};

describe(PublishedProductVariantGrpcService, () => {
  let inputPortMock: Mocked<PublishedProductVariantInputPort>;
  let publishedProductVariantGrpcService: PublishedProductVariantGrpcService;

  beforeAll(() => {
    inputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<PublishedProductVariantInputPort>
    > as Mocked<PublishedProductVariantInputPort>;

    publishedProductVariantGrpcService = new PublishedProductVariantGrpcService(
      inputPortMock,
    );
  });

  describe('.findMany', () => {
    describe.each<
      [
        string,
        PublishedProductVariantFindQueryMessage,
        PublishedProductVariantFindQuery,
      ]
    >([
      ['an empty query', EMPTY_QUERY_MESSAGE_FIXTURE, DEFAULT_QUERY_FIXTURE],
      [
        'empty filters and an empty pagination',
        {
          filters: { ids: [], productIds: [], storeIds: [] },
          pagination: {},
        },
        {
          filters: DEFAULT_QUERY_FIXTURE.filters,
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: [ENTITY_FIXTURE.id],
            productIds: [ENTITY_FIXTURE.productId],
            storeIds: [ENTITY_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 50 },
        },
        {
          filters: {
            ids: [ENTITY_FIXTURE.id],
            productIds: [ENTITY_FIXTURE.productId],
            storeIds: [ENTITY_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        requestFixture: PublishedProductVariantFindQueryMessage,
        expectedQuery: PublishedProductVariantFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            inputPortMock.findMany.mockResolvedValueOnce([ENTITY_FIXTURE]);

            result = await publishedProductVariantGrpcService.findMany({
              request: requestFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find the variants', () => {
            expect(inputPortMock.findMany).toHaveBeenCalledExactlyOnceWith(
              expectedQuery,
            );
          });

          it('should return the variants', () => {
            expect(result).toStrictEqual({
              publishedProductVariants: [MESSAGE_FIXTURE],
            });
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe.each<[string, PublishedProductVariant | null, object]>([
      ['no variant matches', null, {}],
      [
        'a variant matches',
        ENTITY_FIXTURE,
        { publishedProductVariant: MESSAGE_FIXTURE },
      ],
      [
        'a variant without a thumbnail matches',
        { ...ENTITY_FIXTURE, thumbnail: null },
        {
          publishedProductVariant: {
            ...MESSAGE_FIXTURE,
            thumbnail: undefined,
          },
        },
      ],
    ])(
      'when called, and %s',
      (
        _: string,
        variantFixture: PublishedProductVariant | null,
        expected: object,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          inputPortMock.findOne.mockResolvedValueOnce(variantFixture);

          result = await publishedProductVariantGrpcService.findOne({
            request: EMPTY_QUERY_MESSAGE_FIXTURE,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the variant', () => {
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
