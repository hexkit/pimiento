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
  type SignInWithOAuthRequest,
  type SignInWithOAuthResponse,
  type SignInWithPasswordRequest,
  type SignInWithPasswordResponse,
  type SignOutRequest,
  type SignOutResponse,
  type UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type IdTokenCredentials,
  type PasswordCredentials,
} from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { buildHttpAuthentication } from '../calculations/buildHttpAuthentication.js';
import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { AuthenticationHttpController } from './AuthenticationHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';
const NOW_MILLISECONDS: number = 1_765_000_000_000;
const AUTH_GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const OAUTH_GRPC_TIMEOUT_MILLISECONDS: number = 20_000;

interface AccessTokenServiceClientMock {
  signOut: Mock<GrpcUnaryMethod<SignOutRequest, SignOutResponse>>;
}

interface UserSelfServiceClientMock {
  signInWithOAuth: Mock<
    GrpcUnaryMethod<SignInWithOAuthRequest, SignInWithOAuthResponse>
  >;
  signInWithPassword: Mock<
    GrpcUnaryMethod<SignInWithPasswordRequest, SignInWithPasswordResponse>
  >;
}

describe(AuthenticationHttpController, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let userSelfServiceClientMock: UserSelfServiceClientMock;
  let authenticationHttpController: AuthenticationHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      signOut: vitest.fn(),
    };
    userSelfServiceClientMock = {
      signInWithOAuth: vitest.fn(),
      signInWithPassword: vitest.fn(),
    };

    authenticationHttpController = new AuthenticationHttpController(
      userSelfServiceClientMock as unknown as UserSelfServiceClient,
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.signOut', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenServiceClientMock.signOut.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await authenticationHttpController.signOut(
          AccessTokenFixtures.any,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenServiceClient.signOut() with the deadline', () => {
        expect(
          accessTokenServiceClientMock.signOut,
        ).toHaveBeenCalledExactlyOnceWith(
          { accessToken: AccessTokenFixtures.any },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined, so the response has no body', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and accessTokenServiceClient.signOut() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidAccessToken;

        accessTokenServiceClientMock.signOut.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await authenticationHttpController.signOut(AccessTokenFixtures.any);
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

  describe('.signInWithOAuth', () => {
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
        userSelfServiceClientMock.signInWithOAuth.mockImplementationOnce(
          answerGrpcUnaryWith({ grant: AccessTokenFixtures.anyGrant }),
        );

        result = await authenticationHttpController.signInWithOAuth(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signInWithOAuth() with the OAuth deadline', () => {
        expect(
          userSelfServiceClientMock.signInWithOAuth,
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

      it('should return an HttpAuthentication', () => {
        expect(result).toStrictEqual(
          buildHttpAuthentication(AccessTokenFixtures.anyGrant),
        );
      });
    });

    describe('when called, and userSelfServiceClient.signInWithOAuth() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidIdToken;

        userSelfServiceClientMock.signInWithOAuth.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await authenticationHttpController.signInWithOAuth(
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

  describe('.signInWithPassword', () => {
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
        userSelfServiceClientMock.signInWithPassword.mockImplementationOnce(
          answerGrpcUnaryWith({ grant: AccessTokenFixtures.anyGrant }),
        );

        result = await authenticationHttpController.signInWithPassword(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.signInWithPassword() with the deadline', () => {
        expect(
          userSelfServiceClientMock.signInWithPassword,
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

      it('should return an HttpAuthentication', () => {
        expect(result).toStrictEqual(
          buildHttpAuthentication(AccessTokenFixtures.anyGrant),
        );
      });
    });

    describe('when called, and userSelfServiceClient.signInWithPassword() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withAuthenticationFailed;

        userSelfServiceClientMock.signInWithPassword.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await authenticationHttpController.signInWithPassword(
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
