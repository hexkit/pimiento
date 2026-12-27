import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata, type ServiceError } from '@grpc/grpc-js';
import {
  type AccessTokenServiceClient,
  type AuthenticateRequest,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type FindManyStoreManagerResponse,
  type StoreManagerFindQuery,
  type StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { StoreFixtures } from '../../http/fixtures/StoreFixtures.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';
import { findManagedStoreIds } from './findManagedStoreIds.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface StoreManagerServiceClientMock {
  findMany: Mock<
    GrpcUnaryMethod<StoreManagerFindQuery, FindManyStoreManagerResponse>
  >;
}

describe(findManagedStoreIds, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let storeManagerServiceClientMock: StoreManagerServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
    };
    storeManagerServiceClientMock = {
      findMany: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe.each<[string, string[]]>([
    ['no store ids', []],
    ['a store id', [StoreFixtures.any.id]],
  ])('having %s', (_: string, storeIdsFixture: string[]) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeManagerServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ managers: [StoreFixtures.anyManager] }),
        );

        result = await findManagedStoreIds(
          accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
          storeManagerServiceClientMock as unknown as StoreManagerServiceClient,
          AccessTokenFixtures.any,
          storeIdsFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.authenticate() with the deadline', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should call storeManagerServiceClient.findMany() with the store ids, the user id and the deadline', () => {
        expect(
          storeManagerServiceClientMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              storeIds: storeIdsFixture,
              userIds: [UserFixtures.any.id],
            },
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the ids of the managed stores', () => {
        expect(result).toStrictEqual([StoreFixtures.anyManager.storeId]);
      });
    });
  });

  describe('when called, and storeManagerServiceClient.findMany() fails', () => {
    let errorFixture: ServiceError;
    let result: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;

      accessTokenServiceClientMock.authenticate.mockImplementationOnce(
        answerGrpcUnaryWith({ user: UserFixtures.any }),
      );
      storeManagerServiceClientMock.findMany.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await findManagedStoreIds(
          accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
          storeManagerServiceClientMock as unknown as StoreManagerServiceClient,
          AccessTokenFixtures.any,
          [],
        );
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw the gRPC error', () => {
      expect(result).toBe(errorFixture);
    });
  });
});
