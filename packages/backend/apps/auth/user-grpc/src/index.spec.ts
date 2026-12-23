import { describe, expect, it } from 'vitest';

import {
  AccessTokenServiceClient,
  AccessTokenServiceService,
  userErrorDomain,
  UserErrorReason,
  UserSelfServiceClient,
  UserSelfServiceService,
  UserServiceClient,
  UserServiceService,
} from './index.js';

describe(AccessTokenServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the AccessTokenService definition', () => {
        expect(AccessTokenServiceClient.service).toBe(
          AccessTokenServiceService,
        );
      });

      it.each<[keyof typeof AccessTokenServiceService, string]>([
        ['authenticate', '/auth.user.v1.AccessTokenService/Authenticate'],
        [
          'authenticateAdmin',
          '/auth.user.v1.AccessTokenService/AuthenticateAdmin',
        ],
        ['signOut', '/auth.user.v1.AccessTokenService/SignOut'],
      ])('should expose %s', (method, path: string) => {
        expect(AccessTokenServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the access token service', () => {
        expect(AccessTokenServiceClient.serviceName).toBe(
          'auth.user.v1.AccessTokenService',
        );
      });
    });
  });
});

describe(UserSelfServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the UserSelfService definition', () => {
        expect(UserSelfServiceClient.service).toBe(UserSelfServiceService);
      });

      it.each<[keyof typeof UserSelfServiceService, string]>([
        [
          'requestEmailVerification',
          '/auth.user.v1.UserSelfService/RequestEmailVerification',
        ],
        [
          'requestPasswordReset',
          '/auth.user.v1.UserSelfService/RequestPasswordReset',
        ],
        ['resetPassword', '/auth.user.v1.UserSelfService/ResetPassword'],
        ['signInWithOAuth', '/auth.user.v1.UserSelfService/SignInWithOAuth'],
        [
          'signInWithPassword',
          '/auth.user.v1.UserSelfService/SignInWithPassword',
        ],
        [
          'signUpWithOAuthIdentity',
          '/auth.user.v1.UserSelfService/SignUpWithOAuthIdentity',
        ],
        [
          'signUpWithPassword',
          '/auth.user.v1.UserSelfService/SignUpWithPassword',
        ],
        ['verifyEmail', '/auth.user.v1.UserSelfService/VerifyEmail'],
      ])('should expose %s', (method, path: string) => {
        expect(UserSelfServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the user self-service', () => {
        expect(UserSelfServiceClient.serviceName).toBe(
          'auth.user.v1.UserSelfService',
        );
      });
    });
  });
});

describe(UserServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the UserService definition', () => {
        expect(UserServiceClient.service).toBe(UserServiceService);
      });

      it('should expose deleteMany', () => {
        expect(UserServiceClient.service.deleteMany.path).toBe(
          '/auth.user.v1.UserService/DeleteMany',
        );
      });

      it('should expose findMany', () => {
        expect(UserServiceClient.service.findMany.path).toBe(
          '/auth.user.v1.UserService/FindMany',
        );
      });

      it('should expose findOne', () => {
        expect(UserServiceClient.service.findOne.path).toBe(
          '/auth.user.v1.UserService/FindOne',
        );
      });
    });
  });
});

describe('the user error domain', () => {
  describe('when read', () => {
    it('should be the user protobuf package', () => {
      expect(userErrorDomain).toBe('auth.user.v1');
    });
  });
});

describe('the user error reasons', () => {
  describe('when read', () => {
    it.each<[UserErrorReason, string]>([
      [UserErrorReason.ACCESS_FORBIDDEN, 'ACCESS_FORBIDDEN'],
      [
        UserErrorReason.ACCESS_TOKEN_STORE_UNAVAILABLE,
        'ACCESS_TOKEN_STORE_UNAVAILABLE',
      ],
      [UserErrorReason.ATTEMPT_STORE_UNAVAILABLE, 'ATTEMPT_STORE_UNAVAILABLE'],
      [UserErrorReason.AUTHENTICATION_FAILED, 'AUTHENTICATION_FAILED'],
      [UserErrorReason.EMAIL_ALREADY_VERIFIED, 'EMAIL_ALREADY_VERIFIED'],
      [UserErrorReason.EMAIL_NOT_VERIFIED, 'EMAIL_NOT_VERIFIED'],
      [UserErrorReason.INVALID_ACCESS_TOKEN, 'INVALID_ACCESS_TOKEN'],
      [
        UserErrorReason.INVALID_EMAIL_VERIFICATION_TOKEN,
        'INVALID_EMAIL_VERIFICATION_TOKEN',
      ],
      [UserErrorReason.INVALID_ID_TOKEN, 'INVALID_ID_TOKEN'],
      [
        UserErrorReason.INVALID_PASSWORD_RESET_TOKEN,
        'INVALID_PASSWORD_RESET_TOKEN',
      ],
      [UserErrorReason.INVALID_USER, 'INVALID_USER'],
      [UserErrorReason.INVALID_USER_QUERY, 'INVALID_USER_QUERY'],
      [
        UserErrorReason.OAUTH_IDENTITY_ALREADY_USED,
        'OAUTH_IDENTITY_ALREADY_USED',
      ],
      [
        UserErrorReason.OAUTH_ISSUER_ALREADY_LINKED,
        'OAUTH_ISSUER_ALREADY_LINKED',
      ],
      [
        UserErrorReason.OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE,
        'OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE',
      ],
      [
        UserErrorReason.OAUTH_NONCE_STORE_UNAVAILABLE,
        'OAUTH_NONCE_STORE_UNAVAILABLE',
      ],
      [UserErrorReason.TOO_MANY_ATTEMPTS, 'TOO_MANY_ATTEMPTS'],
      [UserErrorReason.USER_EMAIL_ALREADY_USED, 'USER_EMAIL_ALREADY_USED'],
      [UserErrorReason.USER_NOT_FOUND, 'USER_NOT_FOUND'],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});
