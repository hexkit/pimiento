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
  type PublishedProduct,
  type PublishedProductFindQuery,
  type PublishedProductInputPort,
} from '@pimiento/backend-product-application';
import {
  type PublishedProduct as PublishedProductMessage,
  type PublishedProductFindQuery as PublishedProductFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { PublishedProductGrpcService } from './PublishedProductGrpcService.js';

const ENTITY_FIXTURE: PublishedProduct = {
  description: 'A light shirt',
  handle: 'linen-shirt',
  id: '10000000-0000-4000-8000-000000000001',
  images: [
    {
      id: '10000000-0000-4000-8000-000000000003',
      rank: 0,
      url: 'https://cdn.example.com/front.png',
    },
  ],
  isShippable: true,
  options: [
    {
      id: '10000000-0000-4000-8000-000000000004',
      title: 'Size',
      values: [
        {
          id: '10000000-0000-4000-8000-000000000005',
          rank: 0,
          value: 'S',
        },
      ],
    },
  ],
  storeId: '10000000-0000-4000-8000-000000000002',
  subtitle: 'For the summer',
  thumbnail: 'https://cdn.example.com/thumbnail.png',
  title: 'Linen shirt',
};
const MESSAGE_FIXTURE: PublishedProductMessage = {
  description: 'A light shirt',
  handle: 'linen-shirt',
  id: '10000000-0000-4000-8000-000000000001',
  images: ENTITY_FIXTURE.images,
  isShippable: true,
  options: ENTITY_FIXTURE.options,
  storeId: '10000000-0000-4000-8000-000000000002',
  subtitle: 'For the summer',
  thumbnail: 'https://cdn.example.com/thumbnail.png',
  title: 'Linen shirt',
};
const EMPTY_QUERY_MESSAGE_FIXTURE: PublishedProductFindQueryMessage = {};
const DEFAULT_QUERY_FIXTURE: PublishedProductFindQuery = {
  filters: { ids: undefined, storeIds: undefined },
  pagination: { page: 1, pageSize: 5 },
};

describe(PublishedProductGrpcService, () => {
  let inputPortMock: Mocked<PublishedProductInputPort>;
  let publishedProductGrpcService: PublishedProductGrpcService;

  beforeAll(() => {
    inputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<PublishedProductInputPort>
    > as Mocked<PublishedProductInputPort>;

    publishedProductGrpcService = new PublishedProductGrpcService(
      inputPortMock,
    );
  });

  describe('.findMany', () => {
    describe.each<
      [string, PublishedProductFindQueryMessage, PublishedProductFindQuery]
    >([
      ['an empty query', EMPTY_QUERY_MESSAGE_FIXTURE, DEFAULT_QUERY_FIXTURE],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], storeIds: [] }, pagination: {} },
        DEFAULT_QUERY_FIXTURE,
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: [ENTITY_FIXTURE.id],
            storeIds: [ENTITY_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 3 },
        },
        {
          filters: {
            ids: [ENTITY_FIXTURE.id],
            storeIds: [ENTITY_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 3 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        requestFixture: PublishedProductFindQueryMessage,
        expectedQuery: PublishedProductFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            inputPortMock.findMany.mockResolvedValueOnce([ENTITY_FIXTURE]);

            result = await publishedProductGrpcService.findMany({
              request: requestFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find the published products', () => {
            expect(inputPortMock.findMany).toHaveBeenCalledExactlyOnceWith(
              expectedQuery,
            );
          });

          it('should return the published products', () => {
            expect(result).toStrictEqual({
              publishedProducts: [MESSAGE_FIXTURE],
            });
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe.each<[string, PublishedProduct | null, object]>([
      ['no product matches', null, {}],
      [
        'a product matches',
        ENTITY_FIXTURE,
        { publishedProduct: MESSAGE_FIXTURE },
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
          publishedProduct: {
            ...MESSAGE_FIXTURE,
            description: undefined,
            subtitle: undefined,
            thumbnail: undefined,
          },
        },
      ],
    ])(
      'when called, and %s',
      (
        _: string,
        productFixture: PublishedProduct | null,
        expected: object,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          inputPortMock.findOne.mockResolvedValueOnce(productFixture);

          result = await publishedProductGrpcService.findOne({
            request: EMPTY_QUERY_MESSAGE_FIXTURE,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the published product', () => {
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
