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
import {
  type AccessTokenServiceClient,
  type AuthenticateRequest,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type FindOneStoreManagerResponse,
  type StoreManagerFindQuery,
  type StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { answerGrpcUnaryWith } from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { StoreFixtures } from '../../http/fixtures/StoreFixtures.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';
import { isStoreManagerAccessToken } from './isStoreManagerAccessToken.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface StoreManagerServiceClientMock {
  findOne: Mock<
    GrpcUnaryMethod<StoreManagerFindQuery, FindOneStoreManagerResponse>
  >;
}

describe(isStoreManagerAccessToken, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let storeManagerServiceClientMock: StoreManagerServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
    };
    storeManagerServiceClientMock = {
      findOne: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe.each<
    [
      string,
      string | undefined,
      string,
      FindOneStoreManagerResponse,
      string[],
      boolean,
    ]
  >([
    [
      'a store id',
      StoreFixtures.any.id,
      'a manager',
      { manager: StoreFixtures.anyManager },
      [StoreFixtures.any.id],
      true,
    ],
    [
      'an undefined store id',
      undefined,
      'a manager',
      { manager: StoreFixtures.anyManager },
      [],
      true,
    ],
    ['an undefined store id', undefined, 'no manager', {}, [], false],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string | undefined,
      responseDescription: string,
      responseFixture: FindOneStoreManagerResponse,
      expectedStoreIds: string[],
      expected: boolean,
    ) => {
      describe(`when called, and storeManagerServiceClient.findOne() answers ${responseDescription}`, () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
          storeManagerServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith(responseFixture),
          );

          result = await isStoreManagerAccessToken(
            accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
            storeManagerServiceClientMock as unknown as StoreManagerServiceClient,
            AccessTokenFixtures.any,
            storeIdFixture,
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

        it('should call storeManagerServiceClient.findOne() with the deadline', () => {
          expect(
            storeManagerServiceClientMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                storeIds: expectedStoreIds,
                userIds: [UserFixtures.any.id],
              },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return whether the user is a manager', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
