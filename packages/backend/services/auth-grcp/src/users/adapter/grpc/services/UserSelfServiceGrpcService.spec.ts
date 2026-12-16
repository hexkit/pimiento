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
  AuthenticationFailedError,
  EmailVerificationTokenInvalidError,
  OAuthIdentityAlreadyUsedError,
  PasswordResetTokenInvalidError,
  SelfServiceAttemptStoreUnavailableError,
  TooManyAttemptsError,
  UserEmailAlreadyUsedError,
  type UserSelfServiceInputPort,
} from '@pimiento/backend-auth-application';
import {
  type RequestEmailVerificationRequest,
  type RequestPasswordResetRequest,
  type ResetPasswordRequest,
  type SelfServiceVerifyEmailRequest,
  type SignInWithOAuthRequest,
  type SignInWithPasswordRequest,
  type SignUpWithOAuthIdentityRequest,
  type SignUpWithPasswordRequest,
} from '@pimiento/backend-auth-user-grpc';

import { buildAccessTokenGrantMessage } from '../../../../accessTokens/adapter/grpc/calculations/buildAccessTokenGrantMessage.js';
import { AccessTokenFixtures } from '../../../../accessTokens/adapter/grpc/fixtures/AccessTokenFixtures.js';
import { buildUserMessage } from '../calculations/buildUserMessage.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { UserSelfServiceGrpcService } from './UserSelfServiceGrpcService.js';

const CLIENT_ADDRESS: string = '203.0.113.7';
const EMAIL_LINK_TOKEN: string = 'q9Vb2Xc7Nf4Lk0Ws8Rt6Yp1Hm3Jd5Ga-Ze_Uo7Ix2Qv';
const ID_TOKEN: string = 'header.payload.signature';
const NONCE: string = 'n-0S6_WzA2Mj';
const PASSWORD: string = 'correct horse battery staple';

describe(UserSelfServiceGrpcService, () => {
  let userSelfServiceInputPortMock: Mocked<
    Pick<
      UserSelfServiceInputPort,
      | 'requestEmailVerification'
      | 'requestPasswordReset'
      | 'resetPassword'
      | 'signInWithOAuth'
      | 'signInWithPassword'
      | 'signUpWithOAuthIdentity'
      | 'signUpWithPassword'
      | 'verifyEmail'
    >
  >;
  let userSelfServiceGrpcService: UserSelfServiceGrpcService;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      requestEmailVerification: vitest.fn(),
      requestPasswordReset: vitest.fn(),
      resetPassword: vitest.fn(),
      signInWithOAuth: vitest.fn(),
      signInWithPassword: vitest.fn(),
      signUpWithOAuthIdentity: vitest.fn(),
      signUpWithPassword: vitest.fn(),
      verifyEmail: vitest.fn(),
    };

    userSelfServiceGrpcService = new UserSelfServiceGrpcService(
      userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
    );
  });

  describe('.requestEmailVerification', () => {
    let requestFixture: RequestEmailVerificationRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        email: UserFixtures.any.email,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.requestEmailVerification.mockResolvedValueOnce(
          undefined,
        );

        result = await userSelfServiceGrpcService.requestEmailVerification({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.requestEmailVerification()', () => {
        expect(
          userSelfServiceInputPortMock.requestEmailVerification,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          email: requestFixture.email,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe('when called, and userSelfServiceInputPort.requestEmailVerification() rejects', () => {
      let errorFixture: SelfServiceAttemptStoreUnavailableError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new SelfServiceAttemptStoreUnavailableError();

        userSelfServiceInputPortMock.requestEmailVerification.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.requestEmailVerification({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.requestPasswordReset', () => {
    let requestFixture: RequestPasswordResetRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        email: UserFixtures.any.email,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.requestPasswordReset.mockResolvedValueOnce(
          undefined,
        );

        result = await userSelfServiceGrpcService.requestPasswordReset({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.requestPasswordReset()', () => {
        expect(
          userSelfServiceInputPortMock.requestPasswordReset,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          email: requestFixture.email,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe('when called, and userSelfServiceInputPort.requestPasswordReset() rejects', () => {
      let errorFixture: TooManyAttemptsError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new TooManyAttemptsError(60);

        userSelfServiceInputPortMock.requestPasswordReset.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.requestPasswordReset({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.resetPassword', () => {
    let requestFixture: ResetPasswordRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        password: PASSWORD,
        token: EMAIL_LINK_TOKEN,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.resetPassword.mockResolvedValueOnce(
          undefined,
        );

        result = await userSelfServiceGrpcService.resetPassword({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.resetPassword()', () => {
        expect(
          userSelfServiceInputPortMock.resetPassword,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          password: requestFixture.password,
          token: requestFixture.token,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe('when called, and userSelfServiceInputPort.resetPassword() rejects', () => {
      let errorFixture: PasswordResetTokenInvalidError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new PasswordResetTokenInvalidError();

        userSelfServiceInputPortMock.resetPassword.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.resetPassword({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.signInWithOAuth', () => {
    let requestFixture: SignInWithOAuthRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        idToken: ID_TOKEN,
        nonce: NONCE,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.signInWithOAuth.mockResolvedValueOnce(
          AccessTokenFixtures.anyGrant,
        );

        result = await userSelfServiceGrpcService.signInWithOAuth({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signInWithOAuth()', () => {
        expect(
          userSelfServiceInputPortMock.signInWithOAuth,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          idToken: requestFixture.idToken,
          nonce: requestFixture.nonce,
        });
      });

      it('should return the grant message', () => {
        expect(result).toStrictEqual({
          grant: buildAccessTokenGrantMessage(AccessTokenFixtures.anyGrant),
        });
      });
    });

    describe('when called, and userSelfServiceInputPort.signInWithOAuth() rejects', () => {
      let errorFixture: AuthenticationFailedError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AuthenticationFailedError();

        userSelfServiceInputPortMock.signInWithOAuth.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.signInWithOAuth({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.signInWithPassword', () => {
    let requestFixture: SignInWithPasswordRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        email: UserFixtures.any.email,
        password: PASSWORD,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.signInWithPassword.mockResolvedValueOnce(
          AccessTokenFixtures.anyGrant,
        );

        result = await userSelfServiceGrpcService.signInWithPassword({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signInWithPassword()', () => {
        expect(
          userSelfServiceInputPortMock.signInWithPassword,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          email: requestFixture.email,
          password: requestFixture.password,
        });
      });

      it('should return the grant message', () => {
        expect(result).toStrictEqual({
          grant: buildAccessTokenGrantMessage(AccessTokenFixtures.anyGrant),
        });
      });
    });

    describe('when called, and userSelfServiceInputPort.signInWithPassword() rejects', () => {
      let errorFixture: AuthenticationFailedError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AuthenticationFailedError();

        userSelfServiceInputPortMock.signInWithPassword.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.signInWithPassword({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.signUpWithOAuthIdentity', () => {
    let requestFixture: SignUpWithOAuthIdentityRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        idToken: ID_TOKEN,
        nonce: NONCE,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.signUpWithOAuthIdentity.mockResolvedValueOnce(
          UserFixtures.withOAuthIdentity,
        );

        result = await userSelfServiceGrpcService.signUpWithOAuthIdentity({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signUpWithOAuthIdentity()', () => {
        expect(
          userSelfServiceInputPortMock.signUpWithOAuthIdentity,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          idToken: requestFixture.idToken,
          nonce: requestFixture.nonce,
        });
      });

      it('should return the user message', () => {
        expect(result).toStrictEqual({
          user: buildUserMessage(UserFixtures.withOAuthIdentity),
        });
      });
    });

    describe('when called, and userSelfServiceInputPort.signUpWithOAuthIdentity() rejects', () => {
      let errorFixture: OAuthIdentityAlreadyUsedError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new OAuthIdentityAlreadyUsedError();

        userSelfServiceInputPortMock.signUpWithOAuthIdentity.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.signUpWithOAuthIdentity({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.signUpWithPassword', () => {
    let requestFixture: SignUpWithPasswordRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        email: UserFixtures.any.email,
        password: PASSWORD,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.signUpWithPassword.mockResolvedValueOnce(
          UserFixtures.any,
        );

        result = await userSelfServiceGrpcService.signUpWithPassword({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signUpWithPassword()', () => {
        expect(
          userSelfServiceInputPortMock.signUpWithPassword,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          email: requestFixture.email,
          password: requestFixture.password,
        });
      });

      it('should return the user message', () => {
        expect(result).toStrictEqual({
          user: buildUserMessage(UserFixtures.any),
        });
      });
    });

    describe('when called, and userSelfServiceInputPort.signUpWithPassword() rejects', () => {
      let errorFixture: UserEmailAlreadyUsedError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new UserEmailAlreadyUsedError();

        userSelfServiceInputPortMock.signUpWithPassword.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.signUpWithPassword({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.verifyEmail', () => {
    let requestFixture: SelfServiceVerifyEmailRequest;

    beforeAll(() => {
      requestFixture = {
        clientAddress: CLIENT_ADDRESS,
        token: EMAIL_LINK_TOKEN,
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceInputPortMock.verifyEmail.mockResolvedValueOnce(
          undefined,
        );

        result = await userSelfServiceGrpcService.verifyEmail({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.verifyEmail()', () => {
        expect(
          userSelfServiceInputPortMock.verifyEmail,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: requestFixture.clientAddress,
          token: requestFixture.token,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe('when called, and userSelfServiceInputPort.verifyEmail() rejects', () => {
      let errorFixture: EmailVerificationTokenInvalidError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new EmailVerificationTokenInvalidError();

        userSelfServiceInputPortMock.verifyEmail.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userSelfServiceGrpcService.verifyEmail({
            request: requestFixture,
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
});
