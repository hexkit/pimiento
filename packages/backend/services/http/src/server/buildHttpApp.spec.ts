import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  type Mocked,
  vitest,
} from 'vitest';

import 'reflect-metadata';

import { Metadata, type ServiceError } from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { createNoopMeter, type Meter } from '@opentelemetry/api';
import {
  AccessTokenServiceClient,
  type AuthenticateAdminRequest,
  type AuthenticateAdminResponse,
  type AuthenticateRequest,
  type AuthenticateResponse,
  type DeleteManyUsersRequest,
  type DeleteManyUsersResponse,
  type RequestEmailVerificationRequest,
  type RequestEmailVerificationResponse,
  type RequestPasswordResetRequest,
  type RequestPasswordResetResponse,
  type ResetPasswordRequest,
  type ResetPasswordResponse,
  type SelfServiceVerifyEmailRequest,
  type SelfServiceVerifyEmailResponse,
  type SignInWithOAuthRequest,
  type SignInWithOAuthResponse,
  type SignInWithPasswordRequest,
  type SignInWithPasswordResponse,
  type SignOutRequest,
  type SignOutResponse,
  type SignUpWithOAuthIdentityRequest,
  type SignUpWithOAuthIdentityResponse,
  type SignUpWithPasswordRequest,
  type SignUpWithPasswordResponse,
  type FindManyUserResponse,
  type FindOneUserResponse,
  type UserFindQuery,
  type User,
  UserServiceClient,
  UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type Authentication as HttpAuthentication,
  type Problem,
  type ProblemCode,
  type StorePage,
  type User as HttpUser,
  type UserPage,
} from '@pimiento/backend-http';
import { meterProviderIdentifier } from '@pimiento/backend-metrics';
import {
  type FindManyProductOptionResponse,
  type FindManyProductResponse,
  type ProductFindQuery,
  type ProductOptionFindQuery,
  ProductOptionServiceClient,
  ProductServiceClient,
  ProductStatus,
  type UpdateProductRequest,
  type UpdateProductResponse,
} from '@pimiento/backend-product-grpc';
import {
  type AddStoreManagerRequest,
  type AddStoreManagerResponse,
  type CreateStoreRequest,
  type CreateStoreResponse,
  type DeleteStoreRequest,
  type DeleteStoreResponse,
  type FindManyStoreManagerResponse,
  type FindOneStoreManagerResponse,
  type StoreManagerFindQuery,
  type RemoveStoreManagerRequest,
  type RemoveStoreManagerResponse,
  type FindManyStoreResponse,
  type FindOneStoreResponse,
  type StoreFindQuery,
  StoreManagerServiceClient,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { type Hono } from 'hono';
import { Container } from 'inversify';

import { HttpEnvironmentFixtures } from '../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { loggerServiceIdentifier } from '../logger/application/ports/loggerServiceIdentifier.js';
import { GrpcServiceErrorFixtures } from '../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemHttpContainerModule } from '../problems/adapter/inversify/modules/ProblemHttpContainerModule.js';
import { buildGrpcUpdateProductRequest } from '../products/adapter/http/calculations/buildGrpcUpdateProductRequest.js';
import { ProductHttpController } from '../products/adapter/http/controllers/ProductHttpController.js';
import { ProductOptionHttpController } from '../products/adapter/http/controllers/ProductOptionHttpController.js';
import { ProductFixtures } from '../products/adapter/http/fixtures/ProductFixtures.js';
import { buildHttpStore } from '../stores/adapter/http/calculations/buildHttpStore.js';
import { StoreHttpController } from '../stores/adapter/http/controllers/StoreHttpController.js';
import { StoreManagerHttpController } from '../stores/adapter/http/controllers/StoreManagerHttpController.js';
import { StoreFixtures } from '../stores/adapter/http/fixtures/StoreFixtures.js';
import { AnyStoreManagerOrAdminUserGuard } from '../stores/adapter/http/guards/AnyStoreManagerOrAdminUserGuard.js';
import { StoreManagerOrAdminUserGuard } from '../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { AccessTokenFixtures } from '../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../users/adapter/http/fixtures/UserFixtures.js';
import { UserHttpContainerModule } from '../users/adapter/inversify/modules/UserHttpContainerModule.js';
import { buildHttpApp } from './buildHttpApp.js';

const CONNECTION_ADDRESS: string = '203.0.113.7';
const ALLOWED_ORIGIN: string = 'https://app.example.com';
const MAX_BODY_BYTES: number = 16_384;
const NONCE: string = 'n-0S6_WzA2Mj4f9Gq1mL3x';
const ID_TOKEN: string = 'header.payload.signature';
const RETRY_AFTER_SECONDS: number = 91;
const NONCE_MIN_LENGTH: number = 22;
const NONCE_WITH_PLUS_LENGTH: number = 31;
const VERIFICATION_TOKEN: string =
  'q9Vb2Xc7Nf4Lk0Ws8Rt6Yp1Hm3Jd5Ga-Ze_Uo7Ix2Qv';
const RESET_TOKEN: string = 'Rk3Pw8Zx1Vb6Nm0Qa5Ls9Dt2Hy7Gc4Je-Uf_Oi3Kp8W';
const NEW_PASSWORD: string = 'new-secret';
interface Operation {
  method: string;
  path: string;
}

const OPERATIONS: readonly Operation[] = [
  { method: 'POST', path: '/v1/authentications/oauth' },
  { method: 'POST', path: '/v1/authentications/password' },
  { method: 'DELETE', path: '/v1/authentications/current' },
  { method: 'POST', path: '/v1/email-verification-requests' },
  { method: 'POST', path: '/v1/email-verifications' },
  { method: 'POST', path: '/v1/password-reset-requests' },
  { method: 'POST', path: '/v1/password-resets' },
  { method: 'GET', path: '/v1/users' },
  { method: 'GET', path: '/v1/users/me' },
  { method: 'DELETE', path: '/v1/users/{userId}' },
  { method: 'POST', path: '/v1/users/oauth' },
  { method: 'POST', path: '/v1/users/password' },
];

const BEARER_HEADERS: Readonly<Record<string, string>> = {
  authorization: `Bearer ${AccessTokenFixtures.any}`,
};

const PASSWORD_CREDENTIALS: Readonly<Record<string, unknown>> = {
  email: 'jsmith@example.com',
  password: 'correct-horse',
};

const ID_TOKEN_CREDENTIALS: Readonly<Record<string, unknown>> = {
  idToken: ID_TOKEN,
  nonce: NONCE,
};

interface AppRequest {
  body?: string;
  headers?: Record<string, string>;
  method: string;
  path: string;
}

interface AppResponse {
  body: unknown;
  headers: Headers;
  status: number;
}

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
  authenticateAdmin: Mock<
    GrpcUnaryMethod<AuthenticateAdminRequest, AuthenticateAdminResponse>
  >;
  signOut: Mock<GrpcUnaryMethod<SignOutRequest, SignOutResponse>>;
}

interface StoreServiceClientMock {
  create: Mock<GrpcUnaryMethod<CreateStoreRequest, CreateStoreResponse>>;
  delete: Mock<GrpcUnaryMethod<DeleteStoreRequest, DeleteStoreResponse>>;
  findMany: Mock<GrpcUnaryMethod<StoreFindQuery, FindManyStoreResponse>>;
  findOne: Mock<GrpcUnaryMethod<StoreFindQuery, FindOneStoreResponse>>;
}

interface StoreManagerServiceClientMock {
  add: Mock<GrpcUnaryMethod<AddStoreManagerRequest, AddStoreManagerResponse>>;
  findMany: Mock<
    GrpcUnaryMethod<StoreManagerFindQuery, FindManyStoreManagerResponse>
  >;
  findOne: Mock<
    GrpcUnaryMethod<StoreManagerFindQuery, FindOneStoreManagerResponse>
  >;
  remove: Mock<
    GrpcUnaryMethod<RemoveStoreManagerRequest, RemoveStoreManagerResponse>
  >;
}

interface ProductServiceClientMock {
  findMany: Mock<GrpcUnaryMethod<ProductFindQuery, FindManyProductResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateProductRequest, UpdateProductResponse>>;
}

interface ProductOptionServiceClientMock {
  findMany: Mock<
    GrpcUnaryMethod<ProductOptionFindQuery, FindManyProductOptionResponse>
  >;
}

interface ProductClientMocks {
  productOptionServiceClient: ProductOptionServiceClientMock;
  productServiceClient: ProductServiceClientMock;
}

function failStoreManagerMethodOnce(
  storeManagerServiceClientMock: StoreManagerServiceClientMock,
  method: keyof StoreManagerServiceClientMock,
  error: ServiceError,
): void {
  const failByMethod: Record<keyof StoreManagerServiceClientMock, () => void> =
    {
      add: (): void => {
        storeManagerServiceClientMock.add.mockImplementationOnce(
          failGrpcUnaryWith(error),
        );
      },
      findMany: (): void => {
        storeManagerServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(error),
        );
      },
      findOne: (): void => {
        storeManagerServiceClientMock.findOne.mockImplementationOnce(
          failGrpcUnaryWith(error),
        );
      },
      remove: (): void => {
        storeManagerServiceClientMock.remove.mockImplementationOnce(
          failGrpcUnaryWith(error),
        );
      },
    };

  failByMethod[method]();
}

interface PaginatedStoreFindQuery {
  filters: {
    ids: string[];
    nameLike: string | undefined;
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

interface PaginatedUserFindQuery {
  filters: {
    emailLike: string | undefined;
    ids: string[];
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

interface UserServiceClientMock {
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyUsersRequest, DeleteManyUsersResponse>
  >;
  findMany: Mock<GrpcUnaryMethod<UserFindQuery, FindManyUserResponse>>;
  findOne: Mock<GrpcUnaryMethod<UserFindQuery, FindOneUserResponse>>;
}

interface UserSelfServiceClientMock {
  requestEmailVerification: Mock<
    GrpcUnaryMethod<
      RequestEmailVerificationRequest,
      RequestEmailVerificationResponse
    >
  >;
  requestPasswordReset: Mock<
    GrpcUnaryMethod<RequestPasswordResetRequest, RequestPasswordResetResponse>
  >;
  resetPassword: Mock<
    GrpcUnaryMethod<ResetPasswordRequest, ResetPasswordResponse>
  >;
  signInWithOAuth: Mock<
    GrpcUnaryMethod<SignInWithOAuthRequest, SignInWithOAuthResponse>
  >;
  signInWithPassword: Mock<
    GrpcUnaryMethod<SignInWithPasswordRequest, SignInWithPasswordResponse>
  >;
  signUpWithOAuthIdentity: Mock<
    GrpcUnaryMethod<
      SignUpWithOAuthIdentityRequest,
      SignUpWithOAuthIdentityResponse
    >
  >;
  signUpWithPassword: Mock<
    GrpcUnaryMethod<SignUpWithPasswordRequest, SignUpWithPasswordResponse>
  >;
  verifyEmail: Mock<
    GrpcUnaryMethod<
      SelfServiceVerifyEmailRequest,
      SelfServiceVerifyEmailResponse
    >
  >;
}

function buildJsonRequest(
  path: string,
  body: unknown,
  headers: Record<string, string> = {},
): AppRequest {
  return {
    body: JSON.stringify(body),
    headers: {
      'content-type': 'application/json',
      ...headers,
    },
    method: 'POST',
    path,
  };
}

function buildProblem(
  code: ProblemCode,
  status: number,
  title: string,
): Problem {
  return {
    code,
    status,
    title,
    type: 'about:blank',
  };
}

function buildStoreManagerServiceClientMock(): StoreManagerServiceClientMock {
  return {
    add: vitest.fn(),
    findMany: vitest.fn(),
    findOne: vitest.fn(),
    remove: vitest.fn(),
  };
}

async function handle(app: Hono, appRequest: AppRequest): Promise<AppResponse> {
  const requestInit: RequestInit = {
    method: appRequest.method,
  };

  if (appRequest.body !== undefined) {
    requestInit.body = appRequest.body;
  }

  if (appRequest.headers !== undefined) {
    requestInit.headers = appRequest.headers;
  }

  const response: Response = await app.request(appRequest.path, requestInit, {
    incoming: {
      socket: {
        remoteAddress: CONNECTION_ADDRESS,
      },
    },
  });

  const text: string = await response.text();

  return {
    body: text === '' ? undefined : (JSON.parse(text) as unknown),
    headers: response.headers,
    status: response.status,
  };
}

async function buildApp(
  httpEnvironment: HttpEnvironment,
  logger: Logger,
  userSelfServiceClient: UserSelfServiceClientMock,
  accessTokenServiceClient: AccessTokenServiceClientMock,
  storeServiceClient?: StoreServiceClientMock,
  userServiceClient: UserServiceClientMock = {
    deleteMany: vitest.fn(),
    findMany: vitest.fn(),
    findOne: vitest.fn(),
  },
  storeManagerServiceClient: StoreManagerServiceClientMock = buildStoreManagerServiceClientMock(),
  productClients?: ProductClientMocks,
): Promise<Hono> {
  const container: Container = new Container();

  container.bind(loggerServiceIdentifier).toConstantValue(logger);
  container.bind(meterProviderIdentifier).toConstantValue({
    getMeter: (): Meter => createNoopMeter(),
  });
  container
    .bind(AccessTokenServiceClient)
    .toConstantValue(
      accessTokenServiceClient as unknown as AccessTokenServiceClient,
    );
  container
    .bind(UserSelfServiceClient)
    .toConstantValue(userSelfServiceClient as unknown as UserSelfServiceClient);
  container
    .bind(UserServiceClient)
    .toConstantValue(userServiceClient as unknown as UserServiceClient);

  if (storeServiceClient !== undefined) {
    container
      .bind(StoreServiceClient)
      .toConstantValue(storeServiceClient as unknown as StoreServiceClient);
    container
      .bind(StoreManagerServiceClient)
      .toConstantValue(
        storeManagerServiceClient as unknown as StoreManagerServiceClient,
      );
    container.bind(StoreHttpController).toSelf().inSingletonScope();
    container.bind(StoreManagerHttpController).toSelf().inSingletonScope();
    container.bind(AnyStoreManagerOrAdminUserGuard).toSelf().inSingletonScope();
    container.bind(StoreManagerOrAdminUserGuard).toSelf().inSingletonScope();
  }

  if (productClients !== undefined) {
    container
      .bind(ProductServiceClient)
      .toConstantValue(
        productClients.productServiceClient as unknown as ProductServiceClient,
      );
    container
      .bind(ProductOptionServiceClient)
      .toConstantValue(
        productClients.productOptionServiceClient as unknown as ProductOptionServiceClient,
      );
    container.bind(ProductHttpController).toSelf().inSingletonScope();
    container.bind(ProductOptionHttpController).toSelf().inSingletonScope();
  }

  container.load(
    new ProblemHttpContainerModule(),
    new UserHttpContainerModule(),
  );

  return buildHttpApp(container, httpEnvironment, logger);
}

function buildStoreOperationMatcher(operationId: string): unknown {
  return expect.objectContaining({
    operationId,
    security: [{ bearerAuth: [] }],
    tags: ['stores'],
  });
}

function buildHttpUser(user: User): HttpUser {
  return {
    email: user.email,
    emailVerified: user.emailVerified,
    id: user.id,
    oauthIdentities: user.identities.map(
      ({ issuer, subject }: User['identities'][number]) => ({
        issuer,
        subject,
      }),
    ),
    passwordSet: user.passwordSet,
    roles: [...user.roles] as HttpUser['roles'],
  };
}

function buildHttpAuthentication(user: User): HttpAuthentication {
  return {
    accessToken: AccessTokenFixtures.any,
    expiresAt: '2026-12-22T12:00:00.000Z',
    user: buildHttpUser(user),
  };
}

describe(buildHttpApp, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let loggerMock: Mocked<Pick<Logger, 'error' | 'info' | 'warn'>>;
  let storeServiceClientMock: StoreServiceClientMock;
  let userSelfServiceClientMock: UserSelfServiceClientMock;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
      info: vitest.fn(),
      warn: vitest.fn(),
    };
    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
      authenticateAdmin: vitest.fn(),
      signOut: vitest.fn(),
    };
    storeServiceClientMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };
    userSelfServiceClientMock = {
      requestEmailVerification: vitest.fn(),
      requestPasswordReset: vitest.fn(),
      resetPassword: vitest.fn(),
      signInWithOAuth: vitest.fn(),
      signInWithPassword: vitest.fn(),
      signUpWithOAuthIdentity: vitest.fn(),
      signUpWithPassword: vitest.fn(),
      verifyEmail: vitest.fn(),
    };
  });

  describe('having an allowed origin and no trusted proxy hops', () => {
    let app: Hono;

    beforeAll(async () => {
      app = await buildApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
      );
    });

    describe('when called, and a valid password sign-up is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signUpWithPassword.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/users/password', PASSWORD_CREDENTIALS, {
            'x-forwarded-for': '198.51.100.1',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signUpWithPassword() with the connection address', () => {
        expect(
          userSelfServiceClientMock.signUpWithPassword,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CONNECTION_ADDRESS,
            email: PASSWORD_CREDENTIALS['email'],
            password: PASSWORD_CREDENTIALS['password'],
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 201 with the user', () => {
        expect(response).toStrictEqual({
          body: buildHttpUser(UserFixtures.any),
          headers: expect.any(Headers),
          status: 201,
        });
      });

      it('should answer application/json', () => {
        expect(response.headers.get('content-type')).toMatch(
          /^application\/json/,
        );
      });

      it('should answer Cache-Control no-store', () => {
        expect(response.headers.get('cache-control')).toBe('no-store');
      });

      it('should answer X-Content-Type-Options nosniff', () => {
        expect(response.headers.get('x-content-type-options')).toBe('nosniff');
      });
    });

    describe('when called, and a valid ID token sign-up is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signUpWithOAuthIdentity.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withOAuthIdentity }),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/users/oauth', ID_TOKEN_CREDENTIALS),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signUpWithOAuthIdentity()', () => {
        expect(
          userSelfServiceClientMock.signUpWithOAuthIdentity,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CONNECTION_ADDRESS,
            idToken: ID_TOKEN,
            nonce: NONCE,
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 201 with the user without identity ids', () => {
        expect(response).toStrictEqual({
          body: buildHttpUser(UserFixtures.withOAuthIdentity),
          headers: expect.any(Headers),
          status: 201,
        });
      });
    });

    describe('when called, and a valid password sign-in of an admin is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signInWithPassword.mockImplementationOnce(
          answerGrpcUnaryWith({
            grant: {
              ...AccessTokenFixtures.anyGrant,
              user: UserFixtures.withRolesAdminAndMember,
            },
          }),
        );

        response = await handle(
          app,
          buildJsonRequest(
            '/v1/authentications/password',
            PASSWORD_CREDENTIALS,
            {
              'content-type': 'application/json; charset=utf-8',
            },
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signInWithPassword()', () => {
        expect(
          userSelfServiceClientMock.signInWithPassword,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CONNECTION_ADDRESS,
            email: PASSWORD_CREDENTIALS['email'],
            password: PASSWORD_CREDENTIALS['password'],
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 200 with an access token and the roles admin then member', () => {
        expect(response).toStrictEqual({
          body: buildHttpAuthentication(UserFixtures.withRolesAdminAndMember),
          headers: expect.any(Headers),
          status: 200,
        });
      });

      it('should answer no Set-Cookie header', () => {
        expect(response.headers.get('set-cookie')).toBeNull();
      });
    });

    describe('when called, and a valid ID token sign-in is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signInWithOAuth.mockImplementationOnce(
          answerGrpcUnaryWith({
            grant: {
              ...AccessTokenFixtures.anyGrant,
              user: UserFixtures.withOAuthIdentity,
            },
          }),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/authentications/oauth', ID_TOKEN_CREDENTIALS),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signInWithOAuth()', () => {
        expect(
          userSelfServiceClientMock.signInWithOAuth,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CONNECTION_ADDRESS,
            idToken: ID_TOKEN,
            nonce: NONCE,
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 200 with an access token and the user', () => {
        expect(response).toStrictEqual({
          body: buildHttpAuthentication(UserFixtures.withOAuthIdentity),
          headers: expect.any(Headers),
          status: 200,
        });
      });
    });

    describe('when called, and the current user is requested with a live token', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withOAuthIdentity }),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: '/v1/users/me',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.authenticate() with the token', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 200 with the user', () => {
        expect(response).toStrictEqual({
          body: buildHttpUser(UserFixtures.withOAuthIdentity),
          headers: expect.any(Headers),
          status: 200,
        });
      });
    });

    describe('when called, and the current user is requested without a token', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withInvalidAccessToken),
        );

        response = await handle(app, {
          method: 'GET',
          path: '/v1/users/me',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.authenticate() with an empty token', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: '' },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 401 with authentication-required', () => {
        expect(response).toStrictEqual({
          body: buildProblem('authentication-required', 401, 'Unauthorized'),
          headers: expect.any(Headers),
          status: 401,
        });
      });

      it('should answer WWW-Authenticate Bearer', () => {
        expect(response.headers.get('www-authenticate')).toBe('Bearer');
      });
    });

    describe('when called, and a sign-out with a live token is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.signOut.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        response = await handle(app, {
          headers: {
            ...BEARER_HEADERS,
            'content-type': 'text/plain',
          },
          method: 'DELETE',
          path: '/v1/authentications/current',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.signOut() with the token', () => {
        expect(
          accessTokenServiceClientMock.signOut,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 204 without a body', () => {
        expect(response).toStrictEqual({
          body: undefined,
          headers: expect.any(Headers),
          status: 204,
        });
      });
    });

    describe('when called, and a valid email verification is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.verifyEmail.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/email-verifications', {
            token: VERIFICATION_TOKEN,
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.verifyEmail() with the connection address', () => {
        expect(
          userSelfServiceClientMock.verifyEmail,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CONNECTION_ADDRESS,
            token: VERIFICATION_TOKEN,
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 204 with no body', () => {
        expect(response).toStrictEqual({
          body: undefined,
          headers: expect.any(Headers),
          status: 204,
        });
      });

      it('should answer Cache-Control no-store', () => {
        expect(response.headers.get('cache-control')).toBe('no-store');
      });
    });

    describe.each<[string, string]>([
      ['an email', 'jsmith@example.com'],
      ['a malformed email', 'not-an-email'],
    ])(
      'when called, and a verification mail request for %s is handled',
      (_: string, emailFixture: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          userSelfServiceClientMock.requestEmailVerification.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          response = await handle(
            app,
            buildJsonRequest('/v1/email-verification-requests', {
              email: emailFixture,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userSelfServiceClient.requestEmailVerification() with the connection address', () => {
          expect(
            userSelfServiceClientMock.requestEmailVerification,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              clientAddress: CONNECTION_ADDRESS,
              email: emailFixture,
            },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should answer 202 with no body', () => {
          expect(response).toStrictEqual({
            body: undefined,
            headers: expect.any(Headers),
            status: 202,
          });
        });
      },
    );

    describe('when called, and a valid password reset is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.resetPassword.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/password-resets', {
            password: NEW_PASSWORD,
            token: RESET_TOKEN,
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.resetPassword() with the connection address', () => {
        expect(
          userSelfServiceClientMock.resetPassword,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CONNECTION_ADDRESS,
            password: NEW_PASSWORD,
            token: RESET_TOKEN,
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 204 with no body', () => {
        expect(response).toStrictEqual({
          body: undefined,
          headers: expect.any(Headers),
          status: 204,
        });
      });
    });

    describe.each<[string, string]>([
      ['an email', 'jsmith@example.com'],
      ['a malformed email', 'not-an-email'],
    ])(
      'when called, and a password reset request for %s is handled',
      (_: string, emailFixture: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          userSelfServiceClientMock.requestPasswordReset.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          response = await handle(
            app,
            buildJsonRequest('/v1/password-reset-requests', {
              email: emailFixture,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userSelfServiceClient.requestPasswordReset() with the connection address', () => {
          expect(
            userSelfServiceClientMock.requestPasswordReset,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              clientAddress: CONNECTION_ADDRESS,
              email: emailFixture,
            },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should answer 202 with no body', () => {
          expect(response).toStrictEqual({
            body: undefined,
            headers: expect.any(Headers),
            status: 202,
          });
        });
      },
    );

    describe.each<[string, AppRequest, ServiceError, Problem]>([
      [
        'a password sign-in of an unverified user',
        buildJsonRequest('/v1/authentications/password', PASSWORD_CREDENTIALS),
        GrpcServiceErrorFixtures.withEmailNotVerified,
        buildProblem('email-not-verified', 403, 'Forbidden'),
      ],
      [
        'an email verification with a used token',
        buildJsonRequest('/v1/email-verifications', {
          token: VERIFICATION_TOKEN,
        }),
        GrpcServiceErrorFixtures.withInvalidEmailVerificationToken,
        buildProblem('invalid-verification-token', 422, 'Unprocessable Entity'),
      ],
      [
        'an email verification over an attempt limit',
        buildJsonRequest('/v1/email-verifications', {
          token: VERIFICATION_TOKEN,
        }),
        GrpcServiceErrorFixtures.withTooManyAttempts,
        buildProblem('too-many-attempts', 429, 'Too Many Requests'),
      ],
      [
        'a verification mail request during an attempt store outage',
        buildJsonRequest('/v1/email-verification-requests', {
          email: PASSWORD_CREDENTIALS['email'],
        }),
        GrpcServiceErrorFixtures.withAttemptStoreUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a password reset with a used token',
        buildJsonRequest('/v1/password-resets', {
          password: NEW_PASSWORD,
          token: RESET_TOKEN,
        }),
        GrpcServiceErrorFixtures.withInvalidPasswordResetToken,
        buildProblem(
          'invalid-password-reset-token',
          422,
          'Unprocessable Entity',
        ),
      ],
      [
        'a password reset with a short password',
        buildJsonRequest('/v1/password-resets', {
          password: 'short',
          token: RESET_TOKEN,
        }),
        GrpcServiceErrorFixtures.withInvalidUser,
        buildProblem('invalid-user', 422, 'Unprocessable Entity'),
      ],
      [
        'a password reset request over an attempt limit',
        buildJsonRequest('/v1/password-reset-requests', {
          email: PASSWORD_CREDENTIALS['email'],
        }),
        GrpcServiceErrorFixtures.withTooManyAttempts,
        buildProblem('too-many-attempts', 429, 'Too Many Requests'),
      ],
    ])(
      'having %s',
      (
        _: string,
        appRequest: AppRequest,
        error: ServiceError,
        problem: Problem,
      ) => {
        describe('when called, and the request is handled', () => {
          let response: AppResponse;

          beforeAll(async () => {
            userSelfServiceClientMock.signInWithPassword.mockImplementationOnce(
              failGrpcUnaryWith(error),
            );
            userSelfServiceClientMock.verifyEmail.mockImplementationOnce(
              failGrpcUnaryWith(error),
            );
            userSelfServiceClientMock.requestEmailVerification.mockImplementationOnce(
              failGrpcUnaryWith(error),
            );
            userSelfServiceClientMock.resetPassword.mockImplementationOnce(
              failGrpcUnaryWith(error),
            );
            userSelfServiceClientMock.requestPasswordReset.mockImplementationOnce(
              failGrpcUnaryWith(error),
            );

            response = await handle(app, appRequest);
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should answer the problem', () => {
            expect(response).toStrictEqual({
              body: problem,
              headers: expect.any(Headers),
              status: problem.status,
            });
          });

          it('should not log', () => {
            expect(loggerMock.error).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe.each<[string, AppRequest, Problem]>([
      [
        'a roles field asking for admin',
        buildJsonRequest('/v1/users/password', {
          ...PASSWORD_CREDENTIALS,
          roles: ['admin'],
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a roles field asking for member',
        buildJsonRequest('/v1/users/password', {
          ...PASSWORD_CREDENTIALS,
          roles: ['member'],
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a roles field on an ID token sign-up',
        buildJsonRequest('/v1/users/oauth', {
          ...ID_TOKEN_CREDENTIALS,
          roles: ['admin'],
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a role in the query string',
        buildJsonRequest(
          '/v1/users/password?roles=admin',
          PASSWORD_CREDENTIALS,
        ),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a form content type',
        {
          body: 'email=jsmith%40example.com&password=correct-horse',
          headers: {
            'content-type': 'application/x-www-form-urlencoded',
          },
          method: 'POST',
          path: '/v1/users/password',
        },
        buildProblem('unsupported-media-type', 415, 'Unsupported Media Type'),
      ],
      [
        'a JSON content type with another charset',
        buildJsonRequest('/v1/users/password', PASSWORD_CREDENTIALS, {
          'content-type': 'application/json; charset=latin1',
        }),
        buildProblem('unsupported-media-type', 415, 'Unsupported Media Type'),
      ],
      [
        'no content type',
        {
          body: JSON.stringify(PASSWORD_CREDENTIALS),
          method: 'POST',
          path: '/v1/users/password',
        },
        buildProblem('unsupported-media-type', 415, 'Unsupported Media Type'),
      ],
      [
        'a body of 16385 bytes',
        {
          body: `"${'a'.repeat(MAX_BODY_BYTES - 1)}"`,
          headers: {
            'content-type': 'application/json',
          },
          method: 'POST',
          path: '/v1/users/password',
        },
        buildProblem('payload-too-large', 413, 'Payload Too Large'),
      ],
      [
        'malformed JSON',
        {
          body: '{"email":',
          headers: {
            'content-type': 'application/json',
          },
          method: 'POST',
          path: '/v1/authentications/password',
        },
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a body that is not an object',
        buildJsonRequest('/v1/authentications/password', [
          'jsmith@example.com',
          'correct-horse',
        ]),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a body that is a string',
        buildJsonRequest('/v1/authentications/password', 'jsmith@example.com'),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a missing password',
        buildJsonRequest('/v1/users/password', {
          email: PASSWORD_CREDENTIALS['email'],
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a numeric password',
        buildJsonRequest('/v1/users/password', {
          email: PASSWORD_CREDENTIALS['email'],
          password: 12_345_678,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'an unknown field',
        buildJsonRequest('/v1/authentications/password', {
          ...PASSWORD_CREDENTIALS,
          rememberMe: true,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a nonce of 21 characters',
        buildJsonRequest('/v1/authentications/oauth', {
          idToken: ID_TOKEN,
          nonce: 'a'.repeat(NONCE_MIN_LENGTH - 1),
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a nonce with a plus sign',
        buildJsonRequest('/v1/authentications/oauth', {
          idToken: ID_TOKEN,
          nonce: `${'a'.repeat(NONCE_WITH_PLUS_LENGTH)}+`,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a verification token of 42 characters',
        buildJsonRequest('/v1/email-verifications', {
          token: VERIFICATION_TOKEN.slice(1),
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a verification token of 43 characters with "="',
        buildJsonRequest('/v1/email-verifications', {
          token: `${VERIFICATION_TOKEN.slice(1)}=`,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a verification token in the query string',
        buildJsonRequest(
          `/v1/email-verifications?token=${VERIFICATION_TOKEN}`,
          {
            token: VERIFICATION_TOKEN,
          },
        ),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a verification body with an email field',
        buildJsonRequest('/v1/email-verifications', {
          email: PASSWORD_CREDENTIALS['email'],
          token: VERIFICATION_TOKEN,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a verification mail request with a token field',
        buildJsonRequest('/v1/email-verification-requests', {
          email: PASSWORD_CREDENTIALS['email'],
          token: VERIFICATION_TOKEN,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a verification mail request with a numeric email',
        buildJsonRequest('/v1/email-verification-requests', {
          email: 1,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a reset token of 42 characters',
        buildJsonRequest('/v1/password-resets', {
          password: NEW_PASSWORD,
          token: RESET_TOKEN.slice(1),
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a reset token in the query string',
        buildJsonRequest(`/v1/password-resets?token=${RESET_TOKEN}`, {
          password: NEW_PASSWORD,
          token: RESET_TOKEN,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a reset body without a password',
        buildJsonRequest('/v1/password-resets', {
          token: RESET_TOKEN,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a reset body with an email field',
        buildJsonRequest('/v1/password-resets', {
          email: PASSWORD_CREDENTIALS['email'],
          password: NEW_PASSWORD,
          token: RESET_TOKEN,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'a reset request with a password field',
        buildJsonRequest('/v1/password-reset-requests', {
          email: PASSWORD_CREDENTIALS['email'],
          password: NEW_PASSWORD,
        }),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'an unknown path',
        buildJsonRequest('/v1/unknown', PASSWORD_CREDENTIALS),
        buildProblem('not-found', 404, 'Not Found'),
      ],
    ])('having %s', (_: string, appRequest: AppRequest, problem: Problem) => {
      describe('when called, and the request is handled', () => {
        let response: AppResponse;

        beforeAll(async () => {
          response = await handle(app, appRequest);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the self-service client', () => {
          expect(
            userSelfServiceClientMock.signUpWithPassword,
          ).not.toHaveBeenCalled();
          expect(
            userSelfServiceClientMock.signUpWithOAuthIdentity,
          ).not.toHaveBeenCalled();
          expect(
            userSelfServiceClientMock.signInWithPassword,
          ).not.toHaveBeenCalled();
          expect(
            userSelfServiceClientMock.signInWithOAuth,
          ).not.toHaveBeenCalled();
          expect(userSelfServiceClientMock.verifyEmail).not.toHaveBeenCalled();
          expect(
            userSelfServiceClientMock.requestEmailVerification,
          ).not.toHaveBeenCalled();
          expect(
            userSelfServiceClientMock.resetPassword,
          ).not.toHaveBeenCalled();
          expect(
            userSelfServiceClientMock.requestPasswordReset,
          ).not.toHaveBeenCalled();
        });

        it('should answer the problem', () => {
          expect(response).toStrictEqual({
            body: problem,
            headers: expect.any(Headers),
            status: problem.status,
          });
        });

        it('should answer application/problem+json', () => {
          expect(response.headers.get('content-type')).toBe(
            'application/problem+json',
          );
        });

        it('should answer Cache-Control no-store', () => {
          expect(response.headers.get('cache-control')).toBe('no-store');
        });
      });
    });

    describe.each<[string]>([
      ['/v1/users/password'],
      [`/v1/email-verifications?token=${VERIFICATION_TOKEN}`],
      [`/v1/password-resets?token=${RESET_TOKEN}`],
    ])('when called, and a GET on %s is handled', (path: string) => {
      let response: AppResponse;

      beforeAll(async () => {
        response = await handle(app, {
          method: 'GET',
          path,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call userSelfServiceClient.verifyEmail()', () => {
        expect(userSelfServiceClientMock.verifyEmail).not.toHaveBeenCalled();
      });

      it('should not call userSelfServiceClient.resetPassword()', () => {
        expect(userSelfServiceClientMock.resetPassword).not.toHaveBeenCalled();
      });

      it('should answer 405', () => {
        expect(response).toStrictEqual({
          body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
          headers: expect.any(Headers),
          status: 405,
        });
      });

      it('should answer Allow POST', () => {
        expect(response.headers.get('allow')).toBe('POST');
      });
    });

    describe.each<[string, ServiceError, Problem]>([
      [
        'an authentication failure',
        GrpcServiceErrorFixtures.withAuthenticationFailed,
        buildProblem('authentication-failed', 401, 'Unauthorized'),
      ],
      [
        'an oauth-provider failure',
        GrpcServiceErrorFixtures.withInvalidIdToken,
        buildProblem('invalid-id-token', 401, 'Unauthorized'),
      ],
      [
        'an email-already-used failure',
        GrpcServiceErrorFixtures.withUserEmailAlreadyUsed,
        buildProblem('email-already-used', 409, 'Conflict'),
      ],
      [
        'an oauth-identity-already-used failure',
        GrpcServiceErrorFixtures.withOAuthIdentityAlreadyUsed,
        buildProblem('oauth-identity-already-used', 409, 'Conflict'),
      ],
      [
        'an invalid-user failure',
        GrpcServiceErrorFixtures.withInvalidUser,
        buildProblem('invalid-user', 422, 'Unprocessable Entity'),
      ],
      [
        'an email-not-verified failure',
        GrpcServiceErrorFixtures.withEmailNotVerified,
        buildProblem('email-not-verified', 403, 'Forbidden'),
      ],
      [
        'a nonce store outage',
        GrpcServiceErrorFixtures.withOAuthNonceStoreUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a key set refresh store outage',
        GrpcServiceErrorFixtures.withOAuthKeySetRefreshStoreUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
    ])(
      'having an ID token sign-in that fails with %s',
      (_: string, error: ServiceError, problem: Problem) => {
        describe('when called, and the request is handled', () => {
          let response: AppResponse;

          beforeAll(async () => {
            userSelfServiceClientMock.signInWithOAuth.mockImplementationOnce(
              failGrpcUnaryWith(error),
            );

            response = await handle(
              app,
              buildJsonRequest(
                '/v1/authentications/oauth',
                ID_TOKEN_CREDENTIALS,
              ),
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should answer the problem', () => {
            expect(response).toStrictEqual({
              body: problem,
              headers: expect.any(Headers),
              status: problem.status,
            });
          });

          it('should not log', () => {
            expect(loggerMock.error).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('when called, and a password sign-in during an attempt store outage is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signInWithPassword.mockImplementationOnce(
          failGrpcUnaryWith(
            GrpcServiceErrorFixtures.withAttemptStoreUnavailable,
          ),
        );

        response = await handle(
          app,
          buildJsonRequest(
            '/v1/authentications/password',
            PASSWORD_CREDENTIALS,
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer 503 service-unavailable', () => {
        expect(response).toStrictEqual({
          body: buildProblem('service-unavailable', 503, 'Service Unavailable'),
          headers: expect.any(Headers),
          status: 503,
        });
      });
    });

    describe('when called, and a sign-up over an attempt limit is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signUpWithPassword.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withTooManyAttempts),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/users/password', PASSWORD_CREDENTIALS),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer 429', () => {
        expect(response).toStrictEqual({
          body: buildProblem('too-many-attempts', 429, 'Too Many Requests'),
          headers: expect.any(Headers),
          status: 429,
        });
      });

      it('should answer retry-after', () => {
        expect(response.headers.get('retry-after')).toBe(
          RETRY_AFTER_SECONDS.toString(),
        );
      });
    });

    describe('when called, and a sign-up with an unexpected failure is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signUpWithPassword.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withInternal),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/users/password', PASSWORD_CREDENTIALS),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should log the cause', () => {
        expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
          expect.stringContaining('internal error'),
        );
      });

      it('should answer 500 without the cause', () => {
        expect(response).toStrictEqual({
          body: buildProblem('internal-error', 500, 'Internal Server Error'),
          headers: expect.any(Headers),
          status: 500,
        });
      });
    });

    describe('when called, and a sign-in while the auth service is unreachable is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signInWithPassword.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withUnavailable),
        );

        response = await handle(
          app,
          buildJsonRequest(
            '/v1/authentications/password',
            PASSWORD_CREDENTIALS,
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should log the cause', () => {
        expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
          expect.stringContaining('ECONNREFUSED'),
        );
      });

      it('should answer 503 without the cause', () => {
        expect(response).toStrictEqual({
          body: buildProblem('service-unavailable', 503, 'Service Unavailable'),
          headers: expect.any(Headers),
          status: 503,
        });
      });
    });

    describe('when called, and the OpenAPI document is requested', () => {
      let response: AppResponse;

      beforeAll(async () => {
        response = await handle(app, {
          method: 'GET',
          path: '/docs/spec',
        });
      });

      it('should answer an OpenAPI 3.1 document with the twelve operations', () => {
        expect(response).toStrictEqual({
          body: expect.objectContaining({
            openapi: '3.1.1',
            paths: {
              '/v1/authentications/current': {
                delete: expect.objectContaining({
                  operationId: 'signOut',
                  security: [
                    {
                      bearerAuth: [],
                    },
                  ],
                }),
              },
              '/v1/authentications/oauth': {
                post: expect.objectContaining({
                  operationId: 'signInWithOAuth',
                }),
              },
              '/v1/authentications/password': {
                post: expect.objectContaining({
                  operationId: 'signInWithPassword',
                }),
              },
              '/v1/email-verification-requests': {
                post: expect.objectContaining({
                  operationId: 'requestEmailVerification',
                }),
              },
              '/v1/email-verifications': {
                post: expect.objectContaining({
                  operationId: 'verifyEmail',
                }),
              },
              '/v1/password-reset-requests': {
                post: expect.objectContaining({
                  operationId: 'requestPasswordReset',
                }),
              },
              '/v1/password-resets': {
                post: expect.objectContaining({
                  operationId: 'resetPassword',
                }),
              },
              '/v1/users': {
                get: expect.objectContaining({
                  operationId: 'searchUsers',
                  security: [
                    {
                      bearerAuth: [],
                    },
                  ],
                }),
              },
              '/v1/users/{userId}': {
                delete: expect.objectContaining({
                  operationId: 'deleteUser',
                  security: [
                    {
                      bearerAuth: [],
                    },
                  ],
                }),
              },
              '/v1/users/me': {
                get: expect.objectContaining({
                  operationId: 'findCurrentUser',
                  security: [
                    {
                      bearerAuth: [],
                    },
                  ],
                }),
              },
              '/v1/users/oauth': {
                post: expect.objectContaining({
                  operationId: 'signUpWithOAuthIdentity',
                }),
              },
              '/v1/users/password': {
                post: expect.objectContaining({
                  operationId: 'signUpWithPassword',
                }),
              },
            },
          }),
          headers: expect.any(Headers),
          status: 200,
        });
      });

      it('should document 503 on every operation', () => {
        expect(response.body).toStrictEqual(
          expect.objectContaining({
            paths: Object.fromEntries(
              OPERATIONS.map(
                ({ method, path }: Operation): [string, unknown] => [
                  path,
                  {
                    [method.toLowerCase()]: expect.objectContaining({
                      responses: expect.objectContaining({
                        '503': expect.any(Object),
                      }),
                    }),
                  },
                ],
              ),
            ),
          }),
        );
      });

      it('should describe request schemas that forbid other properties', () => {
        expect(response.body).toStrictEqual(
          expect.objectContaining({
            components: expect.objectContaining({
              schemas: expect.objectContaining({
                EmailVerification: expect.objectContaining({
                  additionalProperties: false,
                  required: ['token'],
                }),
                EmailVerificationRequest: expect.objectContaining({
                  additionalProperties: false,
                  required: ['email'],
                }),
                IdTokenCredentials: expect.objectContaining({
                  additionalProperties: false,
                  required: ['idToken', 'nonce'],
                }),
                PasswordCredentials: expect.objectContaining({
                  additionalProperties: false,
                  required: ['email', 'password'],
                }),
                PasswordReset: expect.objectContaining({
                  additionalProperties: false,
                  required: ['token', 'password'],
                }),
                PasswordResetRequest: expect.objectContaining({
                  additionalProperties: false,
                  required: ['email'],
                }),
              }),
            }),
          }),
        );
      });
    });

    describe('when called, and the interactive reference is requested', () => {
      let response: Response;

      beforeAll(async () => {
        response = await app.request('/docs');
      });

      it('should answer 200 with HTML', () => {
        expect({
          contentType: response.headers.get('content-type'),
          status: response.status,
        }).toStrictEqual({
          contentType: expect.stringMatching(/^text\/html/),
          status: 200,
        });
      });
    });

    describe('when called, and a sign-up from an allowed origin is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        userSelfServiceClientMock.signUpWithPassword.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );

        response = await handle(
          app,
          buildJsonRequest('/v1/users/password', PASSWORD_CREDENTIALS, {
            origin: ALLOWED_ORIGIN,
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer Access-Control-Allow-Origin with that origin', () => {
        expect(response.headers.get('access-control-allow-origin')).toBe(
          ALLOWED_ORIGIN,
        );
      });

      it('should answer Vary origin', () => {
        expect(response.headers.get('vary')).toBe('Origin');
      });

      it('should answer no Access-Control-Allow-Credentials header', () => {
        expect(
          response.headers.get('access-control-allow-credentials'),
        ).toBeNull();
      });
    });

    describe.each<[string, string]>(
      OPERATIONS.map(({ method, path }: Operation): [string, string] => [
        path,
        method,
      ]),
    )(
      'when called, and a preflight from an allowed origin to %s is handled',
      (path: string, method: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          response = await handle(app, {
            headers: {
              'access-control-request-headers': 'authorization, content-type',
              'access-control-request-method': method,
              origin: ALLOWED_ORIGIN,
            },
            method: 'OPTIONS',
            path,
          });
        });

        it('should answer 204 with the allow headers', () => {
          expect({
            allowHeaders: response.headers.get('access-control-allow-headers'),
            allowMethods: response.headers.get('access-control-allow-methods'),
            allowOrigin: response.headers.get('access-control-allow-origin'),
            maxAge: response.headers.get('access-control-max-age'),
            status: response.status,
            vary: response.headers.get('vary'),
          }).toStrictEqual({
            allowHeaders: 'authorization,content-type',
            allowMethods: method,
            allowOrigin: ALLOWED_ORIGIN,
            maxAge: '600',
            status: 204,
            vary: 'Origin, Access-Control-Request-Headers',
          });
        });
      },
    );

    describe('when called, and a preflight from another origin is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        response = await handle(app, {
          headers: {
            'access-control-request-method': 'POST',
            origin: 'https://evil.example',
          },
          method: 'OPTIONS',
          path: '/v1/users/password',
        });
      });

      it('should answer no Access-Control-Allow-Origin header', () => {
        expect(response.headers.get('access-control-allow-origin')).toBeNull();
      });
    });
  });

  describe('having one trusted proxy hop', () => {
    let app: Hono;

    beforeAll(async () => {
      app = await buildApp(
        HttpEnvironmentFixtures.withTrustProxyHopsOne,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
      );
    });

    describe('when called, and a sign-in through the proxy is handled', () => {
      beforeAll(async () => {
        userSelfServiceClientMock.signInWithPassword.mockImplementationOnce(
          answerGrpcUnaryWith({ grant: AccessTokenFixtures.anyGrant }),
        );

        await handle(
          app,
          buildJsonRequest(
            '/v1/authentications/password',
            PASSWORD_CREDENTIALS,
            {
              'x-forwarded-for': '198.51.100.9, 198.51.100.1',
            },
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signInWithPassword() with the last forwarded address', () => {
        expect(
          userSelfServiceClientMock.signInWithPassword,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: '198.51.100.1',
            email: PASSWORD_CREDENTIALS['email'],
            password: PASSWORD_CREDENTIALS['password'],
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });
    });
  });

  describe('having an allowed origin and the store controller', () => {
    let app: Hono;

    beforeAll(async () => {
      app = await buildApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
        storeServiceClientMock,
      );
    });

    describe('when called, and a store creation by an admin is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeServiceClientMock.create.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        response = await handle(
          app,
          buildJsonRequest(
            '/v1/stores',
            { name: StoreFixtures.any.name },
            BEARER_HEADERS,
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.authenticateAdmin() with the token', () => {
        expect(
          accessTokenServiceClientMock.authenticateAdmin,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should call storeServiceClient.create() with the name', () => {
        expect(storeServiceClientMock.create).toHaveBeenCalledExactlyOnceWith(
          { name: StoreFixtures.any.name },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 201 with the store', () => {
        expect(response).toStrictEqual({
          body: buildHttpStore({ store: StoreFixtures.any }),
          headers: expect.any(Headers),
          status: 201,
        });
      });
    });

    describe.each<[string, Record<string, unknown>, ServiceError, Problem]>([
      [
        'without a token',
        { name: StoreFixtures.any.name },
        GrpcServiceErrorFixtures.withInvalidAccessToken,
        buildProblem('authentication-required', 401, 'Unauthorized'),
      ],
      [
        'without a token and with an invalid body',
        {},
        GrpcServiceErrorFixtures.withInvalidAccessToken,
        buildProblem('authentication-required', 401, 'Unauthorized'),
      ],
      [
        'by a member',
        { name: StoreFixtures.any.name },
        GrpcServiceErrorFixtures.withAccessForbidden,
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
    ])(
      'when called, and a store creation %s is handled',
      (
        _: string,
        body: Record<string, unknown>,
        errorFixture: ServiceError,
        problem: Problem,
      ) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          response = await handle(app, buildJsonRequest('/v1/stores', body));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeServiceClient.create()', () => {
          expect(storeServiceClientMock.create).not.toHaveBeenCalled();
        });

        it('should answer the problem', () => {
          expect(response).toStrictEqual({
            body: problem,
            headers: expect.any(Headers),
            status: problem.status,
          });
        });
      },
    );
  });
  describe('having an allowed origin and the store search', () => {
    let app: Hono;
    let storeManagerServiceClientMock: StoreManagerServiceClientMock;

    beforeAll(async () => {
      storeManagerServiceClientMock = buildStoreManagerServiceClientMock();

      app = await buildApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
        storeServiceClientMock,
        undefined,
        storeManagerServiceClientMock,
      );
    });

    describe.each<[string, string, PaginatedStoreFindQuery]>([
      [
        'no query string',
        '',
        {
          filters: { ids: [], nameLike: undefined },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'every search parameter',
        `?ids=${StoreFixtures.any.id}&ids=not-a-uuid&nameLike=OUTLET&page=2&pageSize=50`,
        {
          filters: {
            ids: [StoreFixtures.any.id, 'not-a-uuid'],
            nameLike: 'OUTLET',
          },
          pagination: { page: 2, pageSize: 50 },
        },
      ],
    ])(
      'when called, and a store search by an admin with %s is handled',
      (_: string, search: string, expectedRequest: PaginatedStoreFindQuery) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin
            .mockImplementationOnce(
              answerGrpcUnaryWith({
                user: UserFixtures.withRolesAdminAndMember,
              }),
            )
            .mockImplementationOnce(
              answerGrpcUnaryWith({
                user: UserFixtures.withRolesAdminAndMember,
              }),
            );
          storeServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ stores: [StoreFixtures.any] }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'GET',
            path: `/v1/stores${search}`,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeServiceClient.findMany() with the filters and the page', () => {
          expect(
            storeServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            expectedRequest,
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should answer 200 with the store page', () => {
          const expected: StorePage = {
            items: [buildHttpStore({ store: StoreFixtures.any })],
            page: expectedRequest.pagination.page,
            pageSize: expectedRequest.pagination.pageSize,
          };

          expect(response).toStrictEqual({
            body: expected,
            headers: expect.any(Headers),
            status: 200,
          });
        });
      },
    );

    describe.each<[string, string]>([
      ['page 0', '?page=0'],
      ['a page that is not a number', '?page=first'],
      ['page size 51', '?pageSize=51'],
      ['a nameLike of 2 characters', '?nameLike=ou'],
      ['a nameLike of 129 characters', `?nameLike=${'a'.repeat(129)}`],
      ['a repeated nameLike', '?nameLike=outlet&nameLike=north'],
      ['a repeated id', '?ids=a&ids=a'],
      ['an unknown parameter', '?emailLike=acme'],
    ])(
      'when called, and a store search by an admin with %s is handled',
      (_: string, search: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementation(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'GET',
            path: `/v1/stores${search}`,
          });
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not call storeServiceClient.findMany()', () => {
          expect(storeServiceClientMock.findMany).not.toHaveBeenCalled();
        });

        it('should answer 400 with invalid-request', () => {
          expect(response).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            headers: expect.any(Headers),
            status: 400,
          });
        });
      },
    );

    describe('when called, and the store service refuses the store search query', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin
          .mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          )
          .mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
        storeServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withInvalidStoreQuery),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: '/v1/stores?nameLike=%20%20ou',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer 400 with invalid-request', () => {
        expect(response).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          headers: expect.any(Headers),
          status: 400,
        });
      });
    });

    describe('when called, and a store search by a store manager is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin
          .mockImplementationOnce(
            failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
          )
          .mockImplementationOnce(
            failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
          );
        accessTokenServiceClientMock.authenticate
          .mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          )
          .mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.any }),
          );
        storeManagerServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ manager: StoreFixtures.anyManager }),
        );
        storeManagerServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ managers: [StoreFixtures.anyManager] }),
        );
        storeServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ stores: [StoreFixtures.any] }),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: '/v1/stores',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeServiceClient.findMany() with the managed store ids', () => {
        const expected: PaginatedStoreFindQuery = {
          filters: { ids: [StoreFixtures.any.id], nameLike: undefined },
          pagination: { page: 1, pageSize: 10 },
        };

        expect(storeServiceClientMock.findMany).toHaveBeenCalledExactlyOnceWith(
          expected,
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 200 with the store page', () => {
        const expected: StorePage = {
          items: [buildHttpStore({ store: StoreFixtures.any })],
          page: 1,
          pageSize: 10,
        };

        expect(response).toStrictEqual({
          body: expected,
          headers: expect.any(Headers),
          status: 200,
        });
      });
    });

    describe('when called, and a store search by a member who manages no store is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeManagerServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: '/v1/stores',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeServiceClient.findMany()', () => {
        expect(storeServiceClientMock.findMany).not.toHaveBeenCalled();
      });

      it('should answer 403 with forbidden', () => {
        expect(response).toStrictEqual({
          body: buildProblem('forbidden', 403, 'Forbidden'),
          headers: expect.any(Headers),
          status: 403,
        });
      });
    });
  });

  describe('having an allowed origin and the store manager controller', () => {
    const storeManagersPath: string = `/v1/stores/${StoreFixtures.any.id}/managers`;
    const storeManagerPath: string = `${storeManagersPath}/${StoreFixtures.anyManager.userId}`;

    let app: Hono;
    let storeManagerServiceClientMock: StoreManagerServiceClientMock;

    beforeAll(async () => {
      storeManagerServiceClientMock = buildStoreManagerServiceClientMock();

      app = await buildApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
        storeServiceClientMock,
        undefined,
        storeManagerServiceClientMock,
      );
    });

    describe('when called, and an admin lists the managers of a store', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeManagerServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ managers: [StoreFixtures.anyManager] }),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: storeManagersPath,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerServiceClient.findMany() with the store identifier', () => {
        expect(
          storeManagerServiceClientMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(
          { filters: { storeIds: [StoreFixtures.any.id], userIds: [] } },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 200 with exactly the manager user identifiers', () => {
        expect(response).toStrictEqual({
          body: { managers: [{ userId: StoreFixtures.anyManager.userId }] },
          headers: expect.any(Headers),
          status: 200,
        });
      });

      it('should answer application/json', () => {
        expect(response.headers.get('content-type')).toMatch(
          /^application\/json/,
        );
      });
    });

    describe('when called, and an admin lists the managers of an unknown store', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeManagerServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ managers: [] }),
        );
        storeServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: storeManagersPath,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer 404 with store-not-found', () => {
        expect(response).toStrictEqual({
          body: buildProblem('store-not-found', 404, 'Not Found'),
          headers: expect.any(Headers),
          status: 404,
        });
      });
    });

    describe('when called, and a manager of the store deletes it', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeManagerServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ manager: StoreFixtures.anyManager }),
        );
        storeServiceClientMock.delete.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/stores/${StoreFixtures.any.id}`,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerServiceClient.findOne() with the store identifier from the path and the user', () => {
        expect(
          storeManagerServiceClientMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              storeIds: [StoreFixtures.any.id],
              userIds: [UserFixtures.any.id],
            },
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should call storeServiceClient.delete() with the store identifier', () => {
        expect(storeServiceClientMock.delete).toHaveBeenCalledExactlyOnceWith(
          { id: StoreFixtures.any.id },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 204 without a body', () => {
        expect(response).toStrictEqual({
          body: undefined,
          headers: expect.any(Headers),
          status: 204,
        });
      });
    });

    describe('when called, and a member who does not manage the store deletes it', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );
        storeManagerServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );
        storeServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/stores/${StoreFixtures.any.id}`,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeServiceClient.delete()', () => {
        expect(storeServiceClientMock.delete).not.toHaveBeenCalled();
      });

      it('should answer 403 with forbidden', () => {
        expect(response).toStrictEqual({
          body: buildProblem('forbidden', 403, 'Forbidden'),
          headers: expect.any(Headers),
          status: 403,
        });
      });
    });

    describe('when called, and an admin adds the same manager twice', () => {
      let firstResponse: AppResponse;
      let secondResponse: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementation(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeManagerServiceClientMock.add.mockImplementation(
          answerGrpcUnaryWith({}),
        );

        firstResponse = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'PUT',
          path: storeManagerPath,
        });
        secondResponse = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'PUT',
          path: storeManagerPath,
        });
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should call storeManagerServiceClient.add() with the store and the user', () => {
        expect(storeManagerServiceClientMock.add).toHaveBeenNthCalledWith(
          1,
          {
            storeId: StoreFixtures.any.id,
            userId: StoreFixtures.anyManager.userId,
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 204 with no body both times', () => {
        expect([firstResponse, secondResponse]).toStrictEqual([
          { body: undefined, headers: expect.any(Headers), status: 204 },
          { body: undefined, headers: expect.any(Headers), status: 204 },
        ]);
      });
    });

    describe('when called, and an admin removes a manager', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        storeManagerServiceClientMock.remove.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: storeManagerPath,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerServiceClient.remove() with the store and the user', () => {
        expect(
          storeManagerServiceClientMock.remove,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: StoreFixtures.any.id,
            userId: StoreFixtures.anyManager.userId,
          },
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 204 with no body', () => {
        expect(response).toStrictEqual({
          body: undefined,
          headers: expect.any(Headers),
          status: 204,
        });
      });
    });

    describe.each<[string, AppRequest, ServiceError, Problem]>([
      [
        'an anonymous list',
        { method: 'GET', path: storeManagersPath },
        GrpcServiceErrorFixtures.withInvalidAccessToken,
        buildProblem('authentication-required', 401, 'Unauthorized'),
      ],
      [
        'a list by a member',
        { headers: BEARER_HEADERS, method: 'GET', path: storeManagersPath },
        GrpcServiceErrorFixtures.withAccessForbidden,
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
      [
        'an addition by a member naming themselves',
        {
          headers: BEARER_HEADERS,
          method: 'PUT',
          path: `${storeManagersPath}/${UserFixtures.any.id}`,
        },
        GrpcServiceErrorFixtures.withAccessForbidden,
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
      [
        'a removal by a member',
        { headers: BEARER_HEADERS, method: 'DELETE', path: storeManagerPath },
        GrpcServiceErrorFixtures.withAccessForbidden,
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
    ])(
      'when called, and %s is handled',
      (
        _: string,
        appRequest: AppRequest,
        errorFixture: ServiceError,
        problem: Problem,
      ) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          response = await handle(app, appRequest);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the store manager service', () => {
          expect([
            storeManagerServiceClientMock.add.mock.calls,
            storeManagerServiceClientMock.findMany.mock.calls,
            storeManagerServiceClientMock.findOne.mock.calls,
            storeManagerServiceClientMock.remove.mock.calls,
          ]).toStrictEqual([[], [], [], []]);
        });

        it('should answer the problem', () => {
          expect(response).toStrictEqual({
            body: problem,
            headers: expect.any(Headers),
            status: problem.status,
          });
        });
      },
    );

    describe.each<
      [
        string,
        AppRequest,
        keyof StoreManagerServiceClientMock,
        ServiceError,
        Problem,
      ]
    >([
      [
        'an addition of an unknown user',
        { headers: BEARER_HEADERS, method: 'PUT', path: storeManagerPath },
        'add',
        GrpcServiceErrorFixtures.withStoreUserNotFound,
        buildProblem('user-not-found', 404, 'Not Found'),
      ],
      [
        'an addition of a malformed user identifier',
        {
          headers: BEARER_HEADERS,
          method: 'PUT',
          path: `${storeManagersPath}/not-a-uuid`,
        },
        'add',
        GrpcServiceErrorFixtures.withStoreUserNotFound,
        buildProblem('user-not-found', 404, 'Not Found'),
      ],
      [
        'an addition while auth is unreachable',
        { headers: BEARER_HEADERS, method: 'PUT', path: storeManagerPath },
        'add',
        GrpcServiceErrorFixtures.withStoreUserDirectoryUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a removal while the store database is unavailable',
        { headers: BEARER_HEADERS, method: 'DELETE', path: storeManagerPath },
        'remove',
        GrpcServiceErrorFixtures.withStoreDatabaseUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
      [
        'a list while the store service is unreachable',
        { headers: BEARER_HEADERS, method: 'GET', path: storeManagersPath },
        'findMany',
        GrpcServiceErrorFixtures.withUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
    ])(
      'when called, and %s is handled',
      (
        _: string,
        appRequest: AppRequest,
        method: keyof StoreManagerServiceClientMock,
        errorFixture: ServiceError,
        problem: Problem,
      ) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          failStoreManagerMethodOnce(
            storeManagerServiceClientMock,
            method,
            errorFixture,
          );

          response = await handle(app, appRequest);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should answer the problem', () => {
          expect(response).toStrictEqual({
            body: problem,
            headers: expect.any(Headers),
            status: problem.status,
          });
        });
      },
    );

    describe('when called, and an addition with a JSON body is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        response = await handle(app, {
          body: '{}',
          headers: {
            ...BEARER_HEADERS,
            'content-length': '2',
            'content-type': 'application/json',
          },
          method: 'PUT',
          path: storeManagerPath,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeManagerServiceClient.add()', () => {
        expect(storeManagerServiceClientMock.add).not.toHaveBeenCalled();
      });

      it('should answer 400 with invalid-request', () => {
        expect(response).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          headers: expect.any(Headers),
          status: 400,
        });
      });
    });

    describe.each<[string, string, string, string]>([
      ['a bulk addition', 'POST', storeManagersPath, 'GET'],
      [
        'a store replacement',
        'PUT',
        `/v1/stores/${StoreFixtures.any.id}`,
        'GET, PATCH, DELETE',
      ],
      ['a store collection replacement', 'PUT', '/v1/stores', 'POST, GET'],
    ])(
      'when called, and %s is handled',
      (_: string, method: string, path: string, allow: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          response = await handle(app, {
            headers: BEARER_HEADERS,
            method,
            path,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the auth service', () => {
          expect(
            accessTokenServiceClientMock.authenticateAdmin,
          ).not.toHaveBeenCalled();
        });

        it('should answer 405 with method-not-allowed', () => {
          expect(response).toStrictEqual({
            body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
            headers: expect.any(Headers),
            status: 405,
          });
        });

        it(`should answer Allow ${allow}`, () => {
          expect(response.headers.get('allow')).toBe(allow);
        });
      },
    );

    describe('when called, and the OpenAPI document is requested', () => {
      let response: AppResponse;

      beforeAll(async () => {
        response = await handle(app, {
          method: 'GET',
          path: '/docs/spec',
        });
      });

      it('should describe the eight store operations under the stores tag with the bearer scheme', () => {
        expect(response.body).toStrictEqual(
          expect.objectContaining({
            paths: expect.objectContaining({
              '/v1/stores': {
                get: buildStoreOperationMatcher('searchStores'),
                post: buildStoreOperationMatcher('createStore'),
              },
              '/v1/stores/{storeId}': {
                delete: buildStoreOperationMatcher('deleteStore'),
                get: buildStoreOperationMatcher('findStore'),
                patch: buildStoreOperationMatcher('updateStore'),
              },
              '/v1/stores/{storeId}/managers': {
                get: buildStoreOperationMatcher('listStoreManagers'),
              },
              '/v1/stores/{storeId}/managers/{userId}': {
                delete: buildStoreOperationMatcher('removeStoreManager'),
                put: buildStoreOperationMatcher('addStoreManager'),
              },
            }),
          }),
        );
      });
    });
  });

  describe('having an allowed origin and the user search', () => {
    let app: Hono;
    let userServiceClientMock: UserServiceClientMock;

    beforeAll(async () => {
      userServiceClientMock = {
        deleteMany: vitest.fn(),
        findMany: vitest.fn(),
        findOne: vitest.fn(),
      };

      app = await buildApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
        undefined,
        userServiceClientMock,
      );
    });

    describe.each<[string, string, PaginatedUserFindQuery]>([
      [
        'no query string',
        '',
        {
          filters: { emailLike: undefined, ids: [] },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'every search parameter',
        '?emailLike=smith&page=2&pageSize=50',
        {
          filters: { emailLike: 'smith', ids: [] },
          pagination: { page: 2, pageSize: 50 },
        },
      ],
      [
        'ids',
        `?ids=${UserFixtures.any.id}&ids=${UserFixtures.withAnotherId.id.toUpperCase()}`,
        {
          filters: {
            emailLike: undefined,
            ids: [
              UserFixtures.any.id,
              UserFixtures.withAnotherId.id.toUpperCase(),
            ],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
    ])(
      'when called, and a user search by an admin with %s is handled',
      (_: string, search: string, expectedRequest: PaginatedUserFindQuery) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          userServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ users: [UserFixtures.any] }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'GET',
            path: `/v1/users${search}`,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userServiceClient.findMany() with the page', () => {
          expect(
            userServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            expectedRequest,
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should answer 200 with the user page', () => {
          const expected: UserPage = {
            items: [buildHttpUser(UserFixtures.any)],
            page: expectedRequest.pagination.page,
            pageSize: expectedRequest.pagination.pageSize,
          };

          expect(response).toStrictEqual({
            body: expected,
            headers: expect.any(Headers),
            status: 200,
          });
        });
      },
    );

    describe.each<[string, string]>([
      ['page 0', '?page=0'],
      ['a fractional page', '?page=1.5'],
      ['a page that is not a number', '?page=first'],
      ['page size 0', '?pageSize=0'],
      ['page size 51', '?pageSize=51'],
      ['an emailLike of 2 characters', '?emailLike=sm'],
      ['empty ids', '?ids='],
      ['an empty id among ids', `?ids=${UserFixtures.any.id}&ids=`],
      [
        'a repeated id',
        `?ids=${UserFixtures.any.id}&ids=${UserFixtures.any.id}`,
      ],
      [
        '51 ids',
        `?${Array.from(
          { length: 51 },
          (_: unknown, index: number): string =>
            `ids=${String(index).padStart(8, '0')}-0000-4000-8000-000000000000`,
        ).join('&')}`,
      ],
      ['a repeated page', '?page=1&page=2'],
      ['an unknown parameter', '?roles=admin'],
    ])(
      'when called, and a user search by an admin with %s is handled',
      (_: string, search: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementation(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'GET',
            path: `/v1/users${search}`,
          });
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not call userServiceClient.findMany()', () => {
          expect(userServiceClientMock.findMany).not.toHaveBeenCalled();
        });

        it('should answer 400 with invalid-request', () => {
          expect(response).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            headers: expect.any(Headers),
            status: 400,
          });
        });
      },
    );

    describe('when called, and the auth service refuses the user search query', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        userServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withInvalidUserQuery),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: '/v1/users?emailLike=%20%20sm',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer 400 with invalid-request', () => {
        expect(response).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          headers: expect.any(Headers),
          status: 400,
        });
      });
    });

    describe('when called, and a user search by a member is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'GET',
          path: '/v1/users',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call userServiceClient.findMany()', () => {
        expect(userServiceClientMock.findMany).not.toHaveBeenCalled();
      });

      it('should answer 403 with forbidden', () => {
        expect(response).toStrictEqual({
          body: buildProblem('forbidden', 403, 'Forbidden'),
          headers: expect.any(Headers),
          status: 403,
        });
      });
    });
  });

  describe('having an allowed origin and the user deletion', () => {
    let app: Hono;
    let userServiceClientMock: UserServiceClientMock;

    beforeAll(async () => {
      userServiceClientMock = {
        deleteMany: vitest.fn(),
        findMany: vitest.fn(),
        findOne: vitest.fn(),
      };

      app = await buildApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
        undefined,
        userServiceClientMock,
      );
    });

    describe.each<[string, User]>([
      ['a member', UserFixtures.withAnotherId],
      [
        'another admin',
        { ...UserFixtures.withAnotherId, roles: ['admin', 'member'] },
      ],
    ])(
      'when called, and an admin deletes %s',
      (_: string, deletedUserFixture: User) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          userServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith({ user: deletedUserFixture }),
          );
          userServiceClientMock.deleteMany.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'DELETE',
            path: `/v1/users/${deletedUserFixture.id}`,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call accessTokenServiceClient.authenticateAdmin() with the token', () => {
          expect(
            accessTokenServiceClientMock.authenticateAdmin,
          ).toHaveBeenCalledExactlyOnceWith(
            { accessToken: AccessTokenFixtures.any },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should call userServiceClient.findOne() with the identifier', () => {
          expect(userServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
            { filters: { ids: [deletedUserFixture.id] } },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should call userServiceClient.deleteMany() once with the identifier', () => {
          expect(
            userServiceClientMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(
            { ids: [deletedUserFixture.id] },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should answer 204 with no body', () => {
          expect(response).toStrictEqual({
            body: undefined,
            headers: expect.any(Headers),
            status: 204,
          });
        });
      },
    );

    describe('when called, and an admin deletes the same user twice', () => {
      let firstResponse: AppResponse;
      let secondResponse: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementation(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        accessTokenServiceClientMock.authenticate.mockImplementation(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        userServiceClientMock.findOne
          .mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withAnotherId }),
          )
          .mockImplementationOnce(answerGrpcUnaryWith({}));
        userServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        firstResponse = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.withAnotherId.id}`,
        });
        secondResponse = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.withAnotherId.id}`,
        });
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should call userServiceClient.deleteMany() once', () => {
        expect(userServiceClientMock.deleteMany).toHaveBeenCalledTimes(1);
      });

      it('should answer 204, then 404 with user-not-found', () => {
        expect([firstResponse.status, secondResponse.body]).toStrictEqual([
          204,
          buildProblem('user-not-found', 404, 'Not Found'),
        ]);
      });
    });

    describe.each<[string, string]>([
      ['an unknown identifier', UserFixtures.withAnotherId.id],
      ['a malformed identifier', 'not-a-uuid'],
    ])(
      'when called, and an admin deletes a user with %s',
      (_: string, userIdFixture: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          userServiceClientMock.findOne.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'DELETE',
            path: `/v1/users/${userIdFixture}`,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userServiceClient.deleteMany()', () => {
          expect(userServiceClientMock.deleteMany).not.toHaveBeenCalled();
        });

        it('should answer 404 with user-not-found', () => {
          expect(response).toStrictEqual({
            body: buildProblem('user-not-found', 404, 'Not Found'),
            headers: expect.any(Headers),
            status: 404,
          });
        });
      },
    );

    describe.each<[string, string]>([
      ['in lowercase', UserFixtures.withRolesAdminAndMember.id],
      ['in uppercase', UserFixtures.withRolesAdminAndMember.id.toUpperCase()],
    ])(
      'when called, and an admin deletes themselves %s',
      (_: string, userIdFixture: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          accessTokenServiceClientMock.authenticate.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'DELETE',
            path: `/v1/users/${userIdFixture}`,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userServiceClient.deleteMany()', () => {
          expect(userServiceClientMock.deleteMany).not.toHaveBeenCalled();
        });

        it('should answer 409 with cannot-delete-current-user', () => {
          expect(response).toStrictEqual({
            body: buildProblem('cannot-delete-current-user', 409, 'Conflict'),
            headers: expect.any(Headers),
            status: 409,
          });
        });
      },
    );

    describe.each<[string, AppRequest, ServiceError, Problem]>([
      [
        'without a token',
        {
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.withAnotherId.id}`,
        },
        GrpcServiceErrorFixtures.withInvalidAccessToken,
        buildProblem('authentication-required', 401, 'Unauthorized'),
      ],
      [
        'by a member for another user',
        {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.withAnotherId.id}`,
        },
        GrpcServiceErrorFixtures.withAccessForbidden,
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
      [
        'by a member for themselves',
        {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.any.id}`,
        },
        GrpcServiceErrorFixtures.withAccessForbidden,
        buildProblem('forbidden', 403, 'Forbidden'),
      ],
      [
        'while the auth service is unreachable',
        {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.withAnotherId.id}`,
        },
        GrpcServiceErrorFixtures.withUnavailable,
        buildProblem('service-unavailable', 503, 'Service Unavailable'),
      ],
    ])(
      'when called, and a user deletion %s is handled',
      (
        _: string,
        appRequest: AppRequest,
        errorFixture: ServiceError,
        problem: Problem,
      ) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          response = await handle(app, appRequest);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userServiceClient.deleteMany()', () => {
          expect(userServiceClientMock.deleteMany).not.toHaveBeenCalled();
        });

        it('should answer the problem', () => {
          expect(response).toStrictEqual({
            body: problem,
            headers: expect.any(Headers),
            status: problem.status,
          });
        });
      },
    );

    describe('when called, and a user deletion with a JSON body is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        response = await handle(app, {
          body: '{}',
          headers: {
            ...BEARER_HEADERS,
            'content-length': '2',
            'content-type': 'application/json',
          },
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.withAnotherId.id}`,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call accessTokenServiceClient.authenticateAdmin()', () => {
        expect(
          accessTokenServiceClientMock.authenticateAdmin,
        ).not.toHaveBeenCalled();
      });

      it('should not call userServiceClient.deleteMany()', () => {
        expect(userServiceClientMock.deleteMany).not.toHaveBeenCalled();
      });

      it('should answer 400 with invalid-request', () => {
        expect(response).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          headers: expect.any(Headers),
          status: 400,
        });
      });
    });

    describe('when called, and the auth service is unreachable at the deletion', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        userServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withAnotherId }),
        );
        userServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(GrpcServiceErrorFixtures.withDeadlineExceeded),
        );

        response = await handle(app, {
          headers: BEARER_HEADERS,
          method: 'DELETE',
          path: `/v1/users/${UserFixtures.withAnotherId.id}`,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer 503 with service-unavailable', () => {
        expect(response).toStrictEqual({
          body: buildProblem('service-unavailable', 503, 'Service Unavailable'),
          headers: expect.any(Headers),
          status: 503,
        });
      });
    });

    describe.each<[string, string, string, string]>([
      [
        'a GET by an admin to a user path',
        'GET',
        `/v1/users/${UserFixtures.withAnotherId.id}`,
        'DELETE',
      ],
      ['a POST to the users path', 'POST', '/v1/users', 'GET'],
    ])(
      'when called, and %s is handled',
      (_: string, method: string, path: string, allow: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          response = await handle(app, {
            headers: BEARER_HEADERS,
            method,
            path,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the auth service', () => {
          expect(
            accessTokenServiceClientMock.authenticateAdmin,
          ).not.toHaveBeenCalled();
        });

        it('should answer 405 with method-not-allowed', () => {
          expect(response).toStrictEqual({
            body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
            headers: expect.any(Headers),
            status: 405,
          });
        });

        it(`should answer Allow ${allow}`, () => {
          expect(response.headers.get('allow')).toBe(allow);
        });
      },
    );
  });

  describe('having an allowed origin and the product controllers', () => {
    const productsPath: string = `/v1/stores/${StoreFixtures.any.id}/products`;
    const productPath: string = `${productsPath}/${ProductFixtures.anyProduct.id}`;
    const productOptionsPath: string = `/v1/stores/${StoreFixtures.any.id}/product-options`;

    let app: Hono;
    let productOptionServiceClientMock: ProductOptionServiceClientMock;
    let productServiceClientMock: ProductServiceClientMock;

    beforeAll(async () => {
      productOptionServiceClientMock = { findMany: vitest.fn() };
      productServiceClientMock = { findMany: vitest.fn(), update: vitest.fn() };

      app = await buildApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        userSelfServiceClientMock,
        accessTokenServiceClientMock,
        storeServiceClientMock,
        undefined,
        {
          add: vitest.fn(),
          findMany: vitest.fn(),
          findOne: vitest.fn(),
          remove: vitest.fn(),
        },
        {
          productOptionServiceClient: productOptionServiceClientMock,
          productServiceClient: productServiceClientMock,
        },
      );
    });

    describe.each<[string, string, string[], ProductStatus[]]>([
      [
        'one identifier and one status',
        '?ids=a&statuses=draft',
        ['a'],
        [ProductStatus.PRODUCT_STATUS_DRAFT],
      ],
      [
        'repeated identifiers and statuses',
        '?ids=a&ids=b&statuses=draft&statuses=published',
        ['a', 'b'],
        [
          ProductStatus.PRODUCT_STATUS_DRAFT,
          ProductStatus.PRODUCT_STATUS_PUBLISHED,
        ],
      ],
    ])(
      'when called, and a product search by an admin with %s is handled',
      (
        _: string,
        search: string,
        expectedIds: string[],
        expectedStatuses: ProductStatus[],
      ) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          productServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ products: [ProductFixtures.anyProduct] }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'GET',
            path: `${productsPath}${search}`,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productServiceClient.findMany() with every value', () => {
          expect(
            productServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                ids: expectedIds,
                statuses: expectedStatuses,
                storeIds: [StoreFixtures.any.id],
                titleLike: undefined,
              },
              pagination: { page: 1, pageSize: 10 },
            },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should answer 200 with the product page', () => {
          expect(response).toStrictEqual({
            body: {
              items: [ProductFixtures.anyHttpProduct],
              page: 1,
              pageSize: 10,
            },
            headers: expect.any(Headers),
            status: 200,
          });
        });
      },
    );

    describe.each<[string, boolean]>([
      ['true', true],
      ['false', false],
    ])(
      'when called, and a product option search by an admin with isExclusive %s is handled',
      (isExclusive: string, expectedIsExclusive: boolean) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );
          productOptionServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              productOptions: [ProductFixtures.anyProductOption],
            }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'GET',
            path: `${productOptionsPath}?isExclusive=${isExclusive}`,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionServiceClient.findMany() with the boolean', () => {
          expect(
            productOptionServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                ids: [],
                isExclusive: expectedIsExclusive,
                storeIds: [StoreFixtures.any.id],
                titleLike: undefined,
              },
              pagination: { page: 1, pageSize: 10 },
            },
            new Metadata(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should answer 200', () => {
          expect(response.status).toBe(200);
        });
      },
    );

    describe.each<[string, string]>([
      ['an unknown status', `${productsPath}?statuses=archived`],
      ['a repeated titleLike', `${productsPath}?titleLike=abc&titleLike=abd`],
      ['an unknown parameter', `${productsPath}?handle=shirt`],
      ['an isExclusive of yes', `${productOptionsPath}?isExclusive=yes`],
      [
        'a repeated isExclusive',
        `${productOptionsPath}?isExclusive=true&isExclusive=false`,
      ],
    ])(
      'when called, and a search by an admin with %s is handled',
      (_: string, path: string) => {
        let response: AppResponse;

        beforeAll(async () => {
          accessTokenServiceClientMock.authenticateAdmin.mockImplementation(
            answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
          );

          response = await handle(app, {
            headers: BEARER_HEADERS,
            method: 'GET',
            path,
          });
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should answer 400 with invalid-request', () => {
          expect(response).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            headers: expect.any(Headers),
            status: 400,
          });
        });
      },
    );

    describe('when called, and a product update with null and missing fields is handled', () => {
      let response: AppResponse;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );
        productServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            product: ProductFixtures.productWithRequiredFieldsOnly,
          }),
        );

        response = await handle(app, {
          ...buildJsonRequest(
            productPath,
            {
              shippingProfileId: null,
              tagIds: [],
              title: 'Plain shirt',
              weight: null,
            },
            BEARER_HEADERS,
          ),
          method: 'PATCH',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productServiceClient.update() clearing only the null fields', () => {
        expect(productServiceClientMock.update).toHaveBeenCalledExactlyOnceWith(
          buildGrpcUpdateProductRequest(
            StoreFixtures.any.id,
            ProductFixtures.anyProduct.id,
            {
              shippingProfileId: null,
              tagIds: [],
              title: 'Plain shirt',
              weight: null,
            },
          ),
          new Metadata(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should answer 200 with null for each unset field', () => {
        expect(response).toStrictEqual({
          body: ProductFixtures.httpProductWithRequiredFieldsOnly,
          headers: expect.any(Headers),
          status: 200,
        });
      });
    });
  });
});
