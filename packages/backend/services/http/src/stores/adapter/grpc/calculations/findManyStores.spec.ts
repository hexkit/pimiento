import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata } from '@grpc/grpc-js';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type FindManyStoreResponse,
  type StoreFindQuery,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { answerGrpcUnaryWith } from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { StoreFixtures } from '../../http/fixtures/StoreFixtures.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';
import { findManyStores } from './findManyStores.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

describe(findManyStores, () => {
  let findManyMock: Mock<
    GrpcUnaryMethod<StoreFindQuery, FindManyStoreResponse>
  >;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    findManyMock = vitest.fn();
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('having identifiers', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        findManyMock.mockImplementationOnce(
          answerGrpcUnaryWith({ stores: [StoreFixtures.any] }),
        );

        result = await findManyStores(
          { findMany: findManyMock } as unknown as StoreServiceClient,
          new Set([StoreFixtures.any.id]),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeServiceClient.findMany() once with the deadline', () => {
        expect(findManyMock).toHaveBeenCalledExactlyOnceWith(
          { filters: { ids: [StoreFixtures.any.id] } },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the stores', () => {
        expect(result).toStrictEqual([StoreFixtures.any]);
      });
    });
  });

  describe('having no identifiers', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await findManyStores(
          { findMany: findManyMock } as unknown as StoreServiceClient,
          new Set(),
        );
      });

      it('should not call storeServiceClient.findMany()', () => {
        expect(findManyMock).not.toHaveBeenCalled();
      });

      it('should return no stores', () => {
        expect(result).toStrictEqual([]);
      });
    });
  });
});
