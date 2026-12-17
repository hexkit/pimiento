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
  type SearchUsersRequest,
  type SearchUsersResponse,
  type SignUpWithOAuthIdentityRequest,
  type SignUpWithOAuthIdentityResponse,
  type SignUpWithPasswordRequest,
  type SignUpWithPasswordResponse,
  type UserServiceClient,
  type UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type IdTokenCredentials,
  type PasswordCredentials,
  type UserPage,
} from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { buildHttpUser } from '../calculations/buildHttpUser.js';
import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { type UserSearchParameters } from '../models/UserSearchParameters.js';
import { UserHttpController } from './UserHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';
const NOW_MILLISECONDS: number = 1_765_000_000_000;
const AUTH_GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const OAUTH_GRPC_TIMEOUT_MILLISECONDS: number = 20_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface PaginatedSearchUsersRequest {
  emailLike: string | undefined;
  page: number;
  pageSize: number;
}

interface UserServiceClientMock {
  search: Mock<GrpcUnaryMethod<SearchUsersRequest, SearchUsersResponse>>;
}

interface UserSelfServiceClientMock {
  signUpWithOAuthIdentity: Mock<
    GrpcUnaryMethod<
      SignUpWithOAuthIdentityRequest,
      SignUpWithOAuthIdentityResponse
    >
  >;
  signUpWithPassword: Mock<
    GrpcUnaryMethod<SignUpWithPasswordRequest, SignUpWithPasswordResponse>
  >;
}

describe(UserHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let userServiceClientMock: UserServiceClientMock;
  let userSelfServiceClientMock: UserSelfServiceClientMock;
  let userHttpController: UserHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
    };
    userServiceClientMock = {
      search: vitest.fn(),
    };
    userSelfServiceClientMock = {
      signUpWithOAuthIdentity: vitest.fn(),
      signUpWithPassword: vitest.fn(),
    };

    userHttpController = new UserHttpController(
      userSelfServiceClientMock as unknown as UserSelfServiceClient,
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
      userServiceClientMock as unknown as UserServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.findCurrentUser', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );

        result = await userHttpController.findCurrentUser(
          AccessTokenFixtures.any,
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

      it('should return the HttpUser', () => {
        expect(result).toStrictEqual(buildHttpUser(UserFixtures.any));
      });
    });

    describe('when called, and accessTokenServiceClient.authenticate() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidAccessToken;

        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await userHttpController.findCurrentUser(AccessTokenFixtures.any);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.searchUsers', () => {
    describe.each<[string, UserSearchParameters, PaginatedSearchUsersRequest]>([
      ['no parameters', {}, { emailLike: undefined, page: 1, pageSize: 10 }],
      [
        'an emailLike, a page and a page size',
        { emailLike: 'smith', page: 3, pageSize: 50 },
        { emailLike: 'smith', page: 3, pageSize: 50 },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: UserSearchParameters,
        expectedRequest: PaginatedSearchUsersRequest,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            userServiceClientMock.search.mockImplementationOnce(
              answerGrpcUnaryWith({
                users: [UserFixtures.any, UserFixtures.withOAuthIdentity],
              }),
            );

            result = await userHttpController.searchUsers(parametersFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call userServiceClient.search() with the page and the deadline', () => {
            expect(
              userServiceClientMock.search,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return the UserPage', () => {
            const expected: UserPage = {
              items: [
                buildHttpUser(UserFixtures.any),
                buildHttpUser(UserFixtures.withOAuthIdentity),
              ],
              page: expectedRequest.page,
              pageSize: expectedRequest.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and userServiceClient.search() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidAccessToken;

        userServiceClientMock.search.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await userHttpController.searchUsers({ emailLike: 'sm' });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.signUpWithOAuthIdentity', () => {
    let credentialsFixture: IdTokenCredentials;

    beforeAll(() => {
      credentialsFixture = {
        idToken: 'header.payload.signature',
        nonce: 'n-0S6_WzA2Mj4f9Gq1mL3x',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceClientMock.signUpWithOAuthIdentity.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );

        result = await userHttpController.signUpWithOAuthIdentity(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signUpWithOAuthIdentity() with the OAuth deadline', () => {
        expect(
          userSelfServiceClientMock.signUpWithOAuthIdentity,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CLIENT_ADDRESS,
            idToken: credentialsFixture.idToken,
            nonce: credentialsFixture.nonce,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + OAUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the HttpUser', () => {
        expect(result).toStrictEqual(buildHttpUser(UserFixtures.any));
      });
    });

    describe('when called, and userSelfServiceClient.signUpWithOAuthIdentity() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withOAuthIdentityAlreadyUsed;

        userSelfServiceClientMock.signUpWithOAuthIdentity.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await userHttpController.signUpWithOAuthIdentity(
            credentialsFixture,
            CLIENT_ADDRESS,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.signUpWithPassword', () => {
    let credentialsFixture: PasswordCredentials;

    beforeAll(() => {
      credentialsFixture = {
        email: 'jsmith@example.com',
        password: 'correct-horse',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceClientMock.signUpWithPassword.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );

        result = await userHttpController.signUpWithPassword(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signUpWithPassword() with the deadline', () => {
        expect(
          userSelfServiceClientMock.signUpWithPassword,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CLIENT_ADDRESS,
            email: credentialsFixture.email,
            password: credentialsFixture.password,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the HttpUser', () => {
        expect(result).toStrictEqual(buildHttpUser(UserFixtures.any));
      });
    });

    describe('when called, and userSelfServiceClient.signUpWithPassword() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withUserEmailAlreadyUsed;

        userSelfServiceClientMock.signUpWithPassword.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await userHttpController.signUpWithPassword(
            credentialsFixture,
            CLIENT_ADDRESS,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
