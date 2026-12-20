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
  type AuthenticateAdminRequest,
  type AuthenticateAdminResponse,
  type AuthenticateRequest,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type ListStoreManagersRequest,
  type ListStoreManagersResponse,
  type StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { type HonoRequest } from 'hono';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/storeGrpcTimeoutMilliseconds.js';
import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { StoreManagerOrAdminUserGuard } from './StoreManagerOrAdminUserGuard.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
  authenticateAdmin: Mock<
    GrpcUnaryMethod<AuthenticateAdminRequest, AuthenticateAdminResponse>
  >;
}

interface StoreManagerServiceClientMock {
  list: Mock<
    GrpcUnaryMethod<ListStoreManagersRequest, ListStoreManagersResponse>
  >;
}

interface HonoRequestMock {
  header: Mock<(name: string) => string | undefined>;
  param: Mock<(name: string) => string | undefined>;
}

describe(StoreManagerOrAdminUserGuard, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let storeManagerServiceClientMock: StoreManagerServiceClientMock;
  let storeManagerOrAdminUserGuard: StoreManagerOrAdminUserGuard;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
      authenticateAdmin: vitest.fn(),
    };
    storeManagerServiceClientMock = {
      list: vitest.fn(),
    };

    storeManagerOrAdminUserGuard = new StoreManagerOrAdminUserGuard(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      storeManagerServiceClientMock as unknown as StoreManagerServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.activate', () => {
    let requestMock: HonoRequestMock;

    beforeAll(() => {
      requestMock = {
        header: vitest.fn(),
        param: vitest.fn(),
      };
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() answers a user', () => {
      let result: unknown;

      beforeAll(async () => {
        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );

        result = await storeManagerOrAdminUserGuard.activate(
          requestMock as unknown as HonoRequest,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call request.header()', () => {
        expect(requestMock.header).toHaveBeenCalledExactlyOnceWith(
          'authorization',
        );
      });

      it('should call accessTokenServiceClient.authenticateAdmin() with the deadline', () => {
        expect(
          accessTokenServiceClientMock.authenticateAdmin,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should not call accessTokenServiceClient.authenticate()', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
        ).not.toHaveBeenCalled();
      });

      it('should not call storeManagerServiceClient.list()', () => {
        expect(storeManagerServiceClientMock.list).not.toHaveBeenCalled();
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an INVALID_ACCESS_TOKEN failure', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidAccessToken;

        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeManagerOrAdminUserGuard.activate(
            requestMock as unknown as HonoRequest,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call accessTokenServiceClient.authenticate()', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
        ).not.toHaveBeenCalled();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an ACCESS_FORBIDDEN failure, and request.param() answers undefined', () => {
      let result: unknown;

      beforeAll(async () => {
        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        requestMock.param.mockReturnValueOnce(undefined);
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );

        try {
          await storeManagerOrAdminUserGuard.activate(
            requestMock as unknown as HonoRequest,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call request.param()', () => {
        expect(requestMock.param).toHaveBeenCalledExactlyOnceWith('storeId');
      });

      it('should not call accessTokenServiceClient.authenticate()', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
        ).not.toHaveBeenCalled();
      });

      it('should throw a forbidden ProblemError', () => {
        expect(ProblemError.is(result)).toBe(true);
        expect((result as ProblemError).code).toBe('forbidden');
      });
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an ACCESS_FORBIDDEN failure, and accessTokenServiceClient.authenticate() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withAccessTokenStoreUnavailable;

        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        requestMock.param.mockReturnValueOnce(StoreFixtures.any.id);
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeManagerOrAdminUserGuard.activate(
            requestMock as unknown as HonoRequest,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeManagerServiceClient.list()', () => {
        expect(storeManagerServiceClientMock.list).not.toHaveBeenCalled();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an ACCESS_FORBIDDEN failure, and accessTokenServiceClient.authenticate() answers no user', () => {
      let result: unknown;

      beforeAll(async () => {
        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        requestMock.param.mockReturnValueOnce(StoreFixtures.any.id);
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: undefined }),
        );

        try {
          await storeManagerOrAdminUserGuard.activate(
            requestMock as unknown as HonoRequest,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeManagerServiceClient.list()', () => {
        expect(storeManagerServiceClientMock.list).not.toHaveBeenCalled();
      });

      it('should throw an Error', () => {
        expect(result).toBeInstanceOf(Error);
        expect(ProblemError.is(result)).toBe(false);
      });
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an ACCESS_FORBIDDEN failure, and storeManagerServiceClient.list() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withStoreNotFound;

        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        requestMock.param.mockReturnValueOnce(StoreFixtures.any.id);
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeManagerServiceClientMock.list.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await storeManagerOrAdminUserGuard.activate(
            requestMock as unknown as HonoRequest,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an ACCESS_FORBIDDEN failure, and storeManagerServiceClient.list() answers the user in another letter case', () => {
      let result: unknown;

      beforeAll(async () => {
        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        requestMock.param.mockReturnValueOnce(StoreFixtures.any.id);
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({
            user: {
              ...UserFixtures.any,
              id: UserFixtures.any.id.toUpperCase(),
            },
          }),
        );
        storeManagerServiceClientMock.list.mockImplementationOnce(
          answerGrpcUnaryWith({
            managers: [StoreFixtures.anotherManager, StoreFixtures.anyManager],
          }),
        );

        result = await storeManagerOrAdminUserGuard.activate(
          requestMock as unknown as HonoRequest,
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

      it('should call storeManagerServiceClient.list() with the deadline', () => {
        expect(
          storeManagerServiceClientMock.list,
        ).toHaveBeenCalledExactlyOnceWith(
          { storeId: StoreFixtures.any.id },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + STORE_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });

    describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an ACCESS_FORBIDDEN failure, and storeManagerServiceClient.list() answers no manager with the user identifier', () => {
      let result: unknown;

      beforeAll(async () => {
        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        requestMock.param.mockReturnValueOnce(StoreFixtures.any.id);
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeManagerServiceClientMock.list.mockImplementationOnce(
          answerGrpcUnaryWith({ managers: [StoreFixtures.anotherManager] }),
        );

        try {
          await storeManagerOrAdminUserGuard.activate(
            requestMock as unknown as HonoRequest,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a forbidden ProblemError', () => {
        expect(ProblemError.is(result)).toBe(true);
        expect((result as ProblemError).code).toBe('forbidden');
      });
    });
  });
});
